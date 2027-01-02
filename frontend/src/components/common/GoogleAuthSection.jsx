import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../../context/AuthContext'

const hasGoogleClientId = Boolean(
  import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()
)

function GoogleAuthSection({
  rememberMe = false,
  onSuccess,
  onError,
  disabled = false,
}) {
  const { googleLogin } = useAuth()

  if (!hasGoogleClientId) {
    return null
  }

  const handleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      onError?.('Google authentication did not return a credential.')
      return
    }

    try {
      await googleLogin(credentialResponse.credential, rememberMe)
      onSuccess?.()
    } catch (err) {
      onError?.(
        err.response?.data?.message ||
          'Unable to sign in with Google. Please try again.'
      )
    }
  }

  return (
    <>
      <div className="auth-divider">
        <span>or continue with</span>
      </div>

      <div
        className={`auth-google-wrapper ${disabled ? 'auth-google-disabled' : ''}`}
      >
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() =>
            onError?.('Google sign-in was cancelled or failed.')
          }
          width={String(Math.min(360, window.innerWidth - 96))}
          shape="rectangular"
          theme="outline"
          size="large"
        />
      </div>
    </>
  )
}

export default GoogleAuthSection