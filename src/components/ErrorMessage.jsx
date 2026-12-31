function ErrorMessage({ message, onRetry }) {
  return <div className="menu-message error-message" role="alert"><span className="message-icon" aria-hidden="true">!</span><div><h3>The menu took a little break.</h3><p>{message}</p><button className="retry-button" type="button" onClick={onRetry}>Try again <span aria-hidden="true">↗</span></button></div></div>
}

export default ErrorMessage