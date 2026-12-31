import Home from './pages/Home.jsx'
import { CartProvider } from './context/CartContext.jsx'

function App() {
  return <CartProvider><Home /></CartProvider>
}

export default App