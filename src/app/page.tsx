export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f5f5",
      }}
    >
      <div
        style={{
          padding: 40,
          background: "white",
          borderRadius: 12,
          boxShadow: "0 2px 10px rgba(0,0,0,.1)",
          textAlign: "center",
        }}
      >
        <h1>Restaurant Platform</h1>

        <p>Customer • Vendor • Admin Portal</p>

        <div style={{ marginTop: 20 }}>
          Backend API:
          <br />
          http://localhost:4000/api/v1
        </div>
      </div>
    </main>
  );
}