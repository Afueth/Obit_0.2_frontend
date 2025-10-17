/*
 Created on 12-02-2025
 Project: frontend
 Author: Afueth Thomas
*/

"use client";

import { useEffect, useState } from "react";
import { fetchUserDetails } from "@/api/dashboard/fetch_userDetails.jsx";
import AdminDashboard from "@/components/Dashboard/Admin.jsx";
import CommonDashboard from "@/components/Dashboard/Common.jsx";

const Home = () => {
  const [userId, setUserId] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserDetails = async () => {
      try {
        const data = await fetchUserDetails();
        console.log(" User Details Fetched:", data);
        setUserId(data.userId);
        setRole(data.role?.toLowerCase());
      } catch (err) {
        console.error("Error fetching user info:", err);
      } finally {
        setLoading(false);
      }
    };

    loadUserDetails();
  }, []);

  if (loading) {
    return <div className="text-center p-8">Loading Dashboard...</div>;
  }

  if (role === "admin") {
    return <AdminDashboard userId={userId} />;
  }

  return <CommonDashboard userId={userId} />;
};

export default Home;
