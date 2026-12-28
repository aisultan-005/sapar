import { ClerkProvider } from "@clerk/react";
import ClerkApiTokenBridge from "./ClerkApiTokenBridge.jsx";

export default function ClerkRoot({ publishableKey, children }) {
    return (
        <ClerkProvider publishableKey={publishableKey} signInUrl="/sign-in" signUpUrl="/sign-up" afterSignInUrl="/" afterSignUpUrl="/">
            <ClerkApiTokenBridge />
            {children}
        </ClerkProvider>
    );
}
