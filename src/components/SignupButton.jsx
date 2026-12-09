import './SignupButton.css'

// Fast steg 1: denne knappen skal ikke saboteres under workshopen.
export function SignupButton({ onClick }) {
  return (
    <button className="signup-button" type="button" onClick={onClick}>
      Meld dere på <span aria-hidden="true">↗</span>
    </button>
  )
}
