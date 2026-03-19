import { useEffect, useState } from 'react'
import { defaultLanguages } from '@danny101201/shared';
import { Button } from './components/ui/button';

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
      <Button onClick={() => console.log('123')} >Click me 132</Button>
    </>
  )
}

export default App