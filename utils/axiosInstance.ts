import axios from "axios";
import { Alert } from "react-native";
const axiosInstance = axios.create({
    baseURL: "https://nest-api-public.ixe-agent.io.vn/api/v1/",
    headers: {
        "Content-Type": "application/json",
    }
});

axiosInstance.interceptors.request.use(
    (config) => {
        const accessToken = 
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjMsInJvbGUiOiJLaMOhY2ggaMOgbmciLCJzdGF0dXMiOiJBQ1RJVkUiLCJkZXZpY2VJZCI6IjFmMDI1ZTk0LTM0YTAtNmVlMC05ZWE4LTMwYmIyMDQyMzJjZiIsImlhdCI6MTc2MDkwMzIyNiwiZXhwIjoxNzYwOTA1MDI2fQ.QzAoKZHrJDSWsVQIqRNjAsis4XUsFyWAeb6CgVDUrCw";
        if (accessToken) {
            config.headers["Authorization"] = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const status = error?.response?.status;
      const originalRequest = error?.config || {};
  
      if (status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
  
        try {
          const response = await axios.post(
            "https://nest-api-public.ixe-agent.io.vn/api/v1/auths/refresh-token",
            {
              refreshToken:
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjMsImlhdCI6MTc2MDkwMzIyNiwiZXhwIjoxNzYxNTA4MDI2fQ.SyQgeYqBDmqoEvmrhgnm6PJuAsx-kg96eQD6RRwwtC4",
            }
          );
  
          const { accessToken } = response?.data?.data;
  
          axiosInstance.defaults.headers.common["Authorization"] =
            `Bearer ${accessToken}`;
          if (!originalRequest.headers) originalRequest.headers = {};
          originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;
  
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          Alert.alert(
            "Cảnh báo",
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại"
          );
          return Promise.reject(refreshError);
        }
      }
  
      return Promise.reject(error);
    }
  );
  
  export default axiosInstance;