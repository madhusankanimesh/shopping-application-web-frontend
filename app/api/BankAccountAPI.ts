import axios from "axios";
//mport { BASE_URL } from "@/config/baseURL";
import { BASE_URL } from "@/config/baseUrl";
export const getBankAccount = async (userId: number, token: string) => {
  const url = `${BASE_URL}/seller/payments/bank-account/${userId}`;
  const response = await axios.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};
