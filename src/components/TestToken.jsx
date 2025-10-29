import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const TestToken = () => {
  const [tokenInfo, setTokenInfo] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const token = sessionStorage.getItem("token");
      
      if (token) {
        const decoded = jwtDecode(token);
        setTokenInfo({
          rawToken: token,
          decoded: decoded,
          role: decoded.role || "No role found",
          isSuperAdmin: decoded.role === "superadmin"
        });
      } else {
        setError("No token found in sessionStorage");
      }
    } catch (err) {
      setError("Error decoding token: " + err.message);
    }
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h2>Token Debug Information</h2>
      {error ? (
        <div style={{ color: "red" }}>
          <h3>Error:</h3>
          <p>{error}</p>
        </div>
      ) : tokenInfo ? (
        <div>
          <h3>Token Information:</h3>
          <p><strong>Role:</strong> {tokenInfo.role}</p>
          <p><strong>Is Super Admin:</strong> {tokenInfo.isSuperAdmin ? "Yes" : "No"}</p>
          <details>
            <summary>Raw Token (click to expand)</summary>
            <pre style={{ 
              backgroundColor: "#f5f5f5", 
              padding: "10px", 
              overflowX: "auto",
              wordBreak: "break-all"
            }}>
              {tokenInfo.rawToken}
            </pre>
          </details>
          <details>
            <summary>Decoded Token (click to expand)</summary>
            <pre style={{ 
              backgroundColor: "#f5f5f5", 
              padding: "10px", 
              overflowX: "auto"
            }}>
              {JSON.stringify(tokenInfo.decoded, null, 2)}
            </pre>
          </details>
        </div>
      ) : (
        <p>Loading token information...</p>
      )}
    </div>
  );
};

export default TestToken;