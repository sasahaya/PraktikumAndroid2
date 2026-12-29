import axios from "axios";

const ApiLocal = axios.create({
  baseURL: "http://192.168.0.106/api_prodi/api",
  responseType: "json",
  timeout: 5000,
});

export default ApiLocal;
