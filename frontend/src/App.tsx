import { useEffect, useState } from 'react'
import { defaultLanguages } from 'shared';


function App() {
  const [languages, setLanguages] = useState(defaultLanguages);

  useEffect(() => {
    setTimeout(async () => {
      const res = await fetch('http://localhost:3000/languages');
      const languages = await res.json();
      setLanguages(languages);
    }, 3000);
  }, []);

  return (
    <>
      {languages}
    </>
  )
}

export default App