import { Navigate, Outlet, useLocation } from "react-router-dom";
import AuthContext from "./AuthContext";
import { useContext } from "react";
import useSilentSignin from "./useSilentSignin";
import LogoLoader from "../components/Loaders/LogoLoader";
import ServerWakeUpHint from "../components/UI/ServerWakeUpHint";
import useIsTakingLong from "../hooks/useIsTakingLong";

/**
 * Parent element for private react-router-dom routes. Checks if user has signed in, otherwise attempts a silent sign in / redirects to sign up route.
 */
const RequireAuth = () => {
  const { user: signedInUser } = useContext(AuthContext);
  const location = useLocation();

  // Attempt to silently sign in user on application launch/ after browser page refresh - uses refresh token cookie (http only cookie managed by browser)
  const isRunningSilentSignin = useSilentSignin();
  // The API server sleeps when idle - explain a slow first request (cold start can take up to a minute)
  const isTakingLong = useIsTakingLong(isRunningSilentSignin);

  return (
    <>
      <LogoLoader isVisible={isRunningSilentSignin} />
      <div className="pointer-events-none fixed bottom-10 left-0 w-full">
        <ServerWakeUpHint isVisible={isTakingLong && isRunningSilentSignin} />
      </div>

      {!isRunningSilentSignin &&
        (signedInUser ? (
          <Outlet />
        ) : (
          <Navigate to="/signup" state={{ from: location }} replace />
        ))}
    </>
  );
};

export default RequireAuth;
