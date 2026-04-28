module.exports = {
  apps: [{
    name: "nexuspay-api",
    script: "node",
    args: "/var/www/nexuspay/artifacts/api-server/dist/index.mjs",
    env: {
      PORT: "8080",
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://nexuspay_user:StrongPass123!@localhost:5432/nexuspay",
      MPESA_CONSUMER_KEY: "uG3aEbgG4sgv9G5vQ2qGy9ArTo02dP06DnMKjr1H8D68iDDv",
      MPESA_CONSUMER_SECRET: "SJ6xXeBDd4bGAWwGLFgoZZs9CbA0UJBs3GZIwOTniCmhP2qQHNu8Y79Jd9EWmjtf",
      MPESA_PASSKEY: " a42ed4e8744df2379b04d8a7593e5521eec6869756e60c4a91bd7ccae0c1f779",
      MPESA_SHORTCODE: " 4565915",
      SESSION_SECRET: "makamesco_nexus_super_secret_2024"
    }
  }]
}
