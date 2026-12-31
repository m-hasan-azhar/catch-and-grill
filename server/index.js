import cors from 'cors'
import express from 'express'
import { pool } from './db.js'

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(cors())
app.use(express.json({ limit: '100kb' }))

function apiError(status, code, message) {
  const error = new Error(message)
  error.status = status
  error.code = code
  return error
}

function asyncRoute(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next)
  }
}

function sendSuccess(response, status, data, message) {
  const result = { success: true }
  if (message) result.message = message
  result.data = data
  response.status(status).json(result)
}

function getId(request, name = 'id') {
  const id = Number(request.params[name])
  if (!Number.isSafeInteger(id) || id < 1) {
    throw apiError(400, 'INVALID_ID', 'The ID must be a positive whole number.')
  }
  return id
}

function requireObjectBody(request) {
  if (!request.body || typeof request.body !== 'object' || Array.isArray(request.body)) {
    throw apiError(400, 'INVALID_BODY', 'Request body must be a JSON object.')
  }
  return request.body
}

function validateAllowedFields(body, allowedFields) {
  const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field))
  if (unknownFields.length > 0) {
    throw apiError(400, 'UNKNOWN_FIELD', `Unknown field: ${unknownFields[0]}.`)
  }
}

function cleanText(value, field, maxLength, required = true) {
  if (value === undefined && !required) return ''
  if (typeof value !== 'string') {
    throw apiError(400, 'INVALID_FIELD', `${field} must be text.`)
  }
  const cleanValue = value.trim()
  if (required && cleanValue.length === 0) {
    throw apiError(400, 'INVALID_FIELD', `${field} is required.`)
  }
  if (cleanValue.length > maxLength) {
    throw apiError(400, 'INVALID_FIELD', `${field} must be ${maxLength} characters or fewer.`)
  }
  return cleanValue
}

function cleanPrice(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
    throw apiError(400, 'INVALID_PRICE', 'Price must be from 0 to 99,999,999.99 with at most two decimal places.')
  }
  const price = Number(value)
  const cents = Math.round(price * 100)
  if (!Number.isFinite(price) || price < 0 || price > 99_999_999.99 || Math.abs(price * 100 - cents) > 0.000001) {
    throw apiError(400, 'INVALID_PRICE', 'Price must be from 0 to 99,999,999.99 with at most two decimal places.')
  }
  return (cents / 100).toFixed(2)
}

function cleanAvailability(value) {
  if (typeof value !== 'boolean') {
    throw apiError(400, 'INVALID_AVAILABILITY', 'isAvailable must be true or false.')
  }
  return value
}

function formatDish(row) {
  return {
    id: Number(row.id),
    name: row.name,
    category: row.category,
    description: row.description,
    price: Number(row.price),
    isAvailable: Boolean(row.isAvailable),
    createdAt: row.createdAt,
  }
}

function formatMenuValues(body, isUpdate = false) {
  const allowedFields = ['name', 'category', 'description', 'price', 'isAvailable']
  validateAllowedFields(body, allowedFields)

  const values = {}
  if (!isUpdate || Object.hasOwn(body, 'name')) {
    values.name = cleanText(body.name, 'name', 100)
  }
  if (!isUpdate || Object.hasOwn(body, 'category')) {
    values.category = cleanText(body.category, 'category', 60)
  }
  if (!isUpdate || Object.hasOwn(body, 'description')) {
    values.description = cleanText(body.description, 'description', 255, false)
  }
  if (!isUpdate || Object.hasOwn(body, 'price')) {
    values.price = cleanPrice(body.price)
  }
  if (Object.hasOwn(body, 'isAvailable')) {
    values.isAvailable = cleanAvailability(body.isAvailable)
  } else if (!isUpdate) {
    values.isAvailable = true
  }

  if (isUpdate && Object.keys(values).length === 0) {
    throw apiError(400, 'EMPTY_UPDATE', 'Provide at least one dish field to update.')
  }
  return values
}

function isDatabaseUnavailable(error) {
  return [
    'ECONNREFUSED',
    'ETIMEDOUT',
    'EHOSTUNREACH',
    'ENOTFOUND',
    'PROTOCOL_CONNECTION_LOST',
    'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
    'ER_ACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
  ].includes(error.code)
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', message: 'Catch & Grill API is running.' })
})

// User menu routes
app.get('/api/menu', asyncRoute(async (_request, response) => {
  const [rows] = await pool.execute(
    `SELECT id, name, category, description, price, is_available AS isAvailable, created_at AS createdAt
     FROM dishes
     ORDER BY id`,
  )
  sendSuccess(response, 200, rows.map(formatDish))
}))

app.get('/api/menu/:id', asyncRoute(async (request, response) => {
  const id = getId(request)
  const [rows] = await pool.execute(
    `SELECT id, name, category, description, price, is_available AS isAvailable, created_at AS createdAt
     FROM dishes
     WHERE id = ?`,
    [id],
  )
  if (rows.length === 0) {
    throw apiError(404, 'DISH_NOT_FOUND', 'Dish not found.')
  }
  sendSuccess(response, 200, formatDish(rows[0]))
}))

// Save an order and its items together. The total always comes from MySQL prices.
app.post('/api/orders', asyncRoute(async (request, response) => {
  const body = requireObjectBody(request)
  validateAllowedFields(body, ['customerName', 'items', 'total'])
  const customerName = cleanText(body.customerName, 'customerName', 120)

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
    throw apiError(400, 'INVALID_ITEMS', 'items must contain between 1 and 50 dishes.')
  }

  const requestedItems = body.items.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw apiError(400, 'INVALID_ITEM', 'Each item must be an object with dishId and quantity.')
    }
    const dishId = Number(item.dishId)
    const quantity = Number(item.quantity)
    if (!Number.isSafeInteger(dishId) || dishId < 1) {
      throw apiError(400, 'INVALID_DISH_ID', 'Each dishId must be a positive whole number.')
    }
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
      throw apiError(400, 'INVALID_QUANTITY', 'Each quantity must be a whole number from 1 to 99.')
    }
    return { dishId, quantity }
  })

  const dishIds = requestedItems.map((item) => item.dishId)
  if (new Set(dishIds).size !== dishIds.length) {
    throw apiError(400, 'DUPLICATE_DISH', 'Each dish can appear only once in items; combine its quantity.')
  }

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const placeholders = dishIds.map(() => '?').join(', ')
    const [dishRows] = await connection.execute(
      `SELECT id, name, price, is_available AS isAvailable
       FROM dishes
       WHERE id IN (${placeholders})
       FOR UPDATE`,
      dishIds,
    )
    const dishesById = new Map(dishRows.map((dish) => [Number(dish.id), dish]))

    for (const item of requestedItems) {
      const dish = dishesById.get(item.dishId)
      if (!dish) {
        throw apiError(404, 'DISH_NOT_FOUND', `Dish ${item.dishId} was not found.`)
      }
      if (!dish.isAvailable) {
        throw apiError(409, 'DISH_UNAVAILABLE', `${dish.name} is currently sold out.`)
      }
    }

    const totalCents = requestedItems.reduce((sum, item) => {
      const priceCents = Math.round(Number(dishesById.get(item.dishId).price) * 100)
      return sum + priceCents * item.quantity
    }, 0)
    if (totalCents > 9_999_999_999) {
      throw apiError(400, 'TOTAL_TOO_LARGE', 'The order total exceeds the database limit.')
    }
    const total = (totalCents / 100).toFixed(2)
    const [orderResult] = await connection.execute(
      'INSERT INTO orders (customer_name, total) VALUES (?, ?)',
      [customerName, total],
    )
    const orderId = Number(orderResult.insertId)
    const savedItems = []

    for (const item of requestedItems) {
      const dish = dishesById.get(item.dishId)
      const unitPrice = Number(dish.price)
      await connection.execute(
        `INSERT INTO order_items (order_id, dish_id, dish_name, unit_price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.dishId, dish.name, unitPrice.toFixed(2), item.quantity],
      )
      savedItems.push({
        dishId: item.dishId,
        dishName: dish.name,
        unitPrice,
        quantity: item.quantity,
        lineTotal: (Math.round(unitPrice * 100) * item.quantity / 100),
      })
    }

    await connection.commit()
    sendSuccess(response, 201, {
      id: orderId,
      customerName,
      total: Number(total),
      status: 'pending',
      items: savedItems,
    }, `Order #${orderId} placed successfully.`)
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}))

// Admin menu routes
app.post('/api/menu', asyncRoute(async (request, response) => {
  const body = requireObjectBody(request)
  const values = formatMenuValues(body)
  const [result] = await pool.execute(
    `INSERT INTO dishes (name, category, description, price, is_available)
     VALUES (?, ?, ?, ?, ?)`,
    [values.name, values.category, values.description, values.price, values.isAvailable],
  )
  const [rows] = await pool.execute(
    `SELECT id, name, category, description, price, is_available AS isAvailable, created_at AS createdAt
     FROM dishes WHERE id = ?`,
    [result.insertId],
  )
  sendSuccess(response, 201, formatDish(rows[0]), 'Dish created.')
}))

app.put('/api/menu/:id', asyncRoute(async (request, response) => {
  const id = getId(request)
  const body = requireObjectBody(request)
  const values = formatMenuValues(body, true)
  const columns = {
    name: 'name',
    category: 'category',
    description: 'description',
    price: 'price',
    isAvailable: 'is_available',
  }
  const updates = Object.entries(values)
  const setClause = updates.map(([field]) => `${columns[field]} = ?`).join(', ')
  const updateValues = updates.map(([, value]) => value)
  await pool.execute(`UPDATE dishes SET ${setClause} WHERE id = ?`, [...updateValues, id])
  const [rows] = await pool.execute(
    `SELECT id, name, category, description, price, is_available AS isAvailable, created_at AS createdAt
     FROM dishes WHERE id = ?`,
    [id],
  )
  if (rows.length === 0) {
    throw apiError(404, 'DISH_NOT_FOUND', 'Dish not found.')
  }
  sendSuccess(response, 200, formatDish(rows[0]), 'Dish updated.')
}))

app.delete('/api/menu/:id', asyncRoute(async (request, response) => {
  const id = getId(request)
  const [result] = await pool.execute('DELETE FROM dishes WHERE id = ?', [id])
  if (result.affectedRows === 0) {
    throw apiError(404, 'DISH_NOT_FOUND', 'Dish not found.')
  }
  sendSuccess(response, 200, { id }, 'Dish deleted.')
}))

// Admin dashboard and order routes
app.get('/api/admin/stats', asyncRoute(async (_request, response) => {
  const [dishRows] = await pool.execute('SELECT COUNT(*) AS totalDishes FROM dishes')
  const [orderRows] = await pool.execute('SELECT COUNT(*) AS totalOrders FROM orders')
  const [revenueRows] = await pool.execute('SELECT COALESCE(SUM(total), 0) AS totalRevenue FROM orders')
  sendSuccess(response, 200, {
    totalDishes: Number(dishRows[0].totalDishes),
    totalOrders: Number(orderRows[0].totalOrders),
    totalRevenue: Number(revenueRows[0].totalRevenue),
  })
}))

app.get('/api/admin/orders', asyncRoute(async (_request, response) => {
  const [rows] = await pool.execute(
    `SELECT
       o.id AS orderId,
       o.customer_name AS customerName,
       o.total,
       o.status,
       o.created_at AS createdAt,
       oi.dish_id AS dishId,
       oi.dish_name AS dishName,
       oi.unit_price AS unitPrice,
       oi.quantity
     FROM orders AS o
     LEFT JOIN order_items AS oi ON oi.order_id = o.id
     ORDER BY o.created_at DESC, o.id DESC, oi.id ASC`,
  )
  const ordersById = new Map()

  for (const row of rows) {
    const id = Number(row.orderId)
    if (!ordersById.has(id)) {
      ordersById.set(id, {
        id,
        customerName: row.customerName,
        total: Number(row.total),
        status: row.status,
        createdAt: row.createdAt,
        items: [],
      })
    }
    if (row.dishName !== null) {
      ordersById.get(id).items.push({
        dishId: row.dishId === null ? null : Number(row.dishId),
        dishName: row.dishName,
        unitPrice: Number(row.unitPrice),
        quantity: Number(row.quantity),
      })
    }
  }

  sendSuccess(response, 200, [...ordersById.values()])
}))

app.put('/api/admin/orders/:id/status', asyncRoute(async (request, response) => {
  const id = getId(request)
  const body = requireObjectBody(request)
  validateAllowedFields(body, ['status'])
  if (!['pending', 'delivered'].includes(body.status)) {
    throw apiError(400, 'INVALID_STATUS', 'status must be pending or delivered.')
  }

  const [result] = await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [body.status, id])
  if (result.affectedRows === 0) {
    const [rows] = await pool.execute('SELECT id FROM orders WHERE id = ?', [id])
    if (rows.length === 0) {
      throw apiError(404, 'ORDER_NOT_FOUND', 'Order not found.')
    }
  }

  const [rows] = await pool.execute(
    'SELECT id, customer_name AS customerName, total, status, created_at AS createdAt FROM orders WHERE id = ?',
    [id],
  )
  sendSuccess(response, 200, {
    id: Number(rows[0].id),
    customerName: rows[0].customerName,
    total: Number(rows[0].total),
    status: rows[0].status,
    createdAt: rows[0].createdAt,
  }, 'Order status updated.')
}))

app.use((_request, response) => {
  response.status(404).json({
    success: false,
    error: { code: 'ROUTE_NOT_FOUND', message: 'API route not found.' },
  })
})

app.use((error, _request, response, _next) => {
  if (response.headersSent) return

  if (error.type === 'entity.parse.failed') {
    response.status(400).json({ success: false, error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON.' } })
    return
  }
  if (error.type === 'entity.too.large') {
    response.status(413).json({ success: false, error: { code: 'REQUEST_TOO_LARGE', message: 'Request body is too large.' } })
    return
  }
  if (error.code === 'ER_DUP_ENTRY') {
    response.status(409).json({ success: false, error: { code: 'DUPLICATE_DISH', message: 'A dish with that name already exists.' } })
    return
  }
  if (error.status) {
    response.status(error.status).json({ success: false, error: { code: error.code, message: error.message } })
    return
  }
  if (isDatabaseUnavailable(error)) {
    console.error(`MySQL request failed (${error.code}).`)
    response.status(503).json({
      success: false,
      error: { code: 'DATABASE_UNAVAILABLE', message: 'The database is currently unavailable. Please try again shortly.' },
    })
    return
  }

  console.error(`API request failed (${error.code || 'UNKNOWN_ERROR'}).`)
  response.status(500).json({
    success: false,
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected server error occurred.' },
  })
})

app.listen(port, () => {
  console.log(`Catch & Grill API listening on http://localhost:${port}`)
  pool.getConnection()
    .then((connection) => {
      connection.release()
      console.log(`Connected to MySQL database ${process.env.DB_NAME || 'foodhub'}.`)
    })
    .catch((error) => {
      console.error(`MySQL connection unavailable (${error.code || 'CONNECTION_ERROR'}).`)
    })
})
