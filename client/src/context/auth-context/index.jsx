import { createContext, useEffect, useState } from "react";
import { registerService, loginService, checkAuthService } from "@/services";
import { initialSignInFormData, initialSignUpFormData } from "@/config";
import { Skeleton } from "@/components/ui/skeleton";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [signInFormData, setSignInFormData] = useState(initialSignInFormData);
  const [signUpFormData, setSignUpFormData] = useState(initialSignUpFormData);
  const [auth, setAuth] = useState({
    authenticate: false,
    user: null,
  });
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate(); // ✅ Fixing navigation

  async function handleRegisterUser(event) {
    event.preventDefault();
    const data = await registerService(signUpFormData);
    //changes
    if (data.success) {
      toast.success("Signup Successful! Redirecting...");
      setTimeout(() => {
        navigate("/"); // ✅ Redirect to login page after signup
      }, 2000);
    } else {
      toast.error("Signup Failed! Try again.");
    }
  }

  async function handleLoginUser(event) {
    event.preventDefault();

    try {
        const data = await loginService(signInFormData);
        console.log("Login Response:", data); // ✅ Debugging ke liye API response dekhne ke liye

        if (data?.success) {
            sessionStorage.setItem("accessToken", JSON.stringify(data?.data?.accessToken));
            setAuth({ authenticate: true, user: data?.data?.user });

            toast.success("Login Successful!");

            setTimeout(() => {
                if (data?.data?.user?.role === "Instructor") {
                    navigate("/instructor");
                } else {
                    navigate("/");
                }
            }, 2000);
        } else {
            toast.error(data?.message || "Invalid Credentials! Please try again."); // ✅ Ensure message is displayed
        }
    } catch (error) {
        console.error("Login Error:", error);
        toast.error(error?.response?.data?.message || "Something went wrong!!!"); // ✅ Handle API errors
    }
}

  //check auth user

  async function checkAuthUser() {
    try {
      const data = await checkAuthService();
      if (data.success) {
        setAuth({
          authenticate: true,
          user: data.data.user,
        });
        setLoading(false);
      } else {
        setAuth({
          authenticate: false,
          user: null,
        });
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      if (!error?.response?.data?.success) {
        setAuth({
          authenticate: false,
          user: null,
        });
        setLoading(false);
      }
    }
  }

  function resetCredentials() {
    setAuth({
      authenticate: false,
      user: null,
    });
  }

  useEffect(() => {
    checkAuthUser();
  }, []);

  console.log(auth, "gf");

  return (
    <AuthContext.Provider
      value={{
        signInFormData,
        setSignInFormData,
        signUpFormData,
        setSignUpFormData,
        handleRegisterUser,
        handleLoginUser,
        auth,
        resetCredentials,
      }}
    >
      {loading ? <Skeleton /> : children}
      <ToastContainer position="top-right" autoClose={3000} />
    </AuthContext.Provider>
  );
}
