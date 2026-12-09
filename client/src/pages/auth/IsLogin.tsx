import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/store/hooks";
import axios from "axios";
import { IS_LOGIN_API } from "@/app/api";
import { authCheckComplete, loginSuccess } from "@/redux/reducers/auth.reducers";

export default function IsLogin() {
  const { isLogin } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const checkIsLogin = async () => {
      try {
        const res = await axios.get(IS_LOGIN_API, { withCredentials: true });
        if (res?.data?.data) {
          dispatch(loginSuccess({ user: res.data.data, isLogin: true }));
        } else {
          dispatch(authCheckComplete());
        }
      } catch {
        dispatch(authCheckComplete());
      }
    };

    if (!isLogin) {
      checkIsLogin();
    }
  }, [isLogin, dispatch]);

  return null;
}
