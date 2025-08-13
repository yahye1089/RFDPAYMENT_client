import { Routes, Route } from "react-router-dom";
import { SignIn, SignUp } from "@/pages/auth";

export function Auth() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center">
      <Routes>
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
      </Routes>
    </div>
  );
}

export default Auth;
