---
description: How to set up and integrate Google Authentication in the project
---

# Google Authentication Setup Guide

This guide walks you through the steps to enable "Sign in with Google" for your application.

## 1. Google Cloud Console Configuration

1.  **Create a Project**: Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new project.
2.  **Configure OAuth Consent Screen**:
    *   Navigate to **APIs & Services > OAuth consent screen**.
    *   Choose **External** user type.
    *   Fill in the required App Information (App name, support email, developer contact).
3.  **Create Credentials**:
    *   Go to **APIs & Services > Credentials**.
    *   Click **+ Create Credentials** and select **OAuth client ID**.
    *   Select **Web application** as the application type.
    *   **Authorized JavaScript origins**: Add `http://localhost:3000`.
    *   **Authorized redirect URIs**: Add `http://localhost:3000`.
4.  **Copy Client ID**: Once created, copy the **Client ID**. You will need this for the next steps.

## 2. Backend Configuration

1.  Open [backend/.env](file:///c:/Users/fab/Desktop/ecommercepro/backend/.env).
2.  Add or update the following line:
    ```env
    GOOGLE_CLIENT_ID=your_actual_client_id_here
    ```

## 3. Frontend Implementation

1.  **Install Library**: Run the following in the `app` directory:
    ```bash
    npm install @react-oauth/google
    ```
2.  **Wrap Application**: In `index.js`, wrap your app with `GoogleOAuthProvider`:
    ```javascript
    import { GoogleOAuthProvider } from '@react-oauth/google';

    <GoogleOAuthProvider clientId="your_actual_client_id_here">
      <App />
    </GoogleOAuthProvider>
    ```
3.  **Add Login Button**: In `Login.js`, use the `GoogleLogin` component:
    ```javascript
    import { GoogleLogin } from '@react-oauth/google';

    <GoogleLogin
      onSuccess={credentialResponse => {
        handleGoogleLogin(credentialResponse.credential);
      }}
      onError={() => {
        console.log('Login Failed');
      }}
    />
    ```

## 4. Backend verification

The backend is already equipped with a `googleLogin` controller that verifies the token received from the frontend and creates/logs in the user.

---

> [!IMPORTANT]
> Ensure the `GOOGLE_CLIENT_ID` in the backend matches the one used in the frontend.
