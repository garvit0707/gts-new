export default defineEventHandler((event) => {
  // Handle Chrome DevTools and other well-known paths
  // This prevents the router warning by properly handling these requests
  
  setResponseStatus(event, 404)
  return null
})