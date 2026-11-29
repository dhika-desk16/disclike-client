import { createBrowserRouter, RouterProvider } from "react-router";
import router from "./app/router";

function App() {
  const appRouter = createBrowserRouter(router);

  return <RouterProvider router={appRouter} />;
}

export default App;