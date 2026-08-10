import Quiz from "./pages/Quiz";

function App() {
  return (
	// <BrowserRouter>
  // <Route path="/" element={<Home />}/>
  // <Route path="/quiz" element={<Quiz />}/>
		// <div className="page-content">
    //   <h1>Questions pour un majorant</h1>
    <>
      <div className="flex justify-center border-b border-accent p-2">
        <img src="../public/logo.jpeg" className="h-20"></img>
      </div>
      <Quiz />
    </>
    // </div>
	// </BrowserRouter>
  );
}

export default App;
