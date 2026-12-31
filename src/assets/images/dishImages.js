// Free-to-use Unsplash photos matched to the seeded menu dishes.
const image = (photoId) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=80`

export const dishImages = {
  'Fish Fry': image('photo-1569172128162-8bee1c732e69'),
  'Fish and Chips': image('photo-1697748836791-9ddf7e616ece'),
  'Fish Tikka': image('photo-1600699899970-b1c9fadd8f9e'),
  'Grilled Prawns': image('photo-1746212087584-edcdb21f44b9'),
  'Prawn Biryani': image('photo-1761314025611-957a20e3e8a3'),
  'Seafood Fried Rice': image('photo-1789615731032-138a45510ce4'),
  'Seafood Platter': image('photo-1779333863055-9aaeb540cc4a'),
  'Crispy Calamari': image('photo-1675377668870-baf9b35763f9'),
}