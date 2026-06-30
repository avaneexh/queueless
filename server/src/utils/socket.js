export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    socket.on("join:dashboard", ({ role, businessId } = {}) => {
      if (role === "super_admin") {
        socket.join("dashboard:super_admin");
      }

      if (role === "business_admin" && businessId) {
        socket.join(`dashboard:business:${businessId}`);
        socket.join(`business:${businessId}`);
      }
    });

    socket.on("join:service", (serviceId) => {
      socket.join(`service:${serviceId}`);
    });

    socket.on("join:token", (tokenId) => {
      socket.join(`token:${tokenId}`);
    });
  });
};
