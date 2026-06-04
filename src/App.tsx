import { useEffect, useState } from 'react';
import './App.css';
import useDebounce from './useDebounce';

type TExistence = { exists: boolean; isFile?: boolean };

// A function to validate the URL (synchronous)
function isValidUrlFun(str: string) {
  try {
    const url = new URL(str);
    return ['http:', 'https:', 'mailto:'].includes(url.protocol);
  } catch {
    return false;
  }
}

// A function to validate the URL's existence and checking if the link is a file/folder
const checkExistenceFun = (url: string): Promise<TExistence> => {
  return new Promise((resolve, reject) => {
    // Added and setTimout to mock a delay in the server.
    setTimeout(() => {
      const exists = Math.round(Math.random());
      if (exists) {
        try {
          const path = new URL(url).pathname;
          const pathnameArr = path.split('/');
          const last = pathnameArr[pathnameArr.length - 1];
          resolve({ exists: true, isFile: last.includes('.') });
        } catch (err) {
          reject(err);
        }
      } else {
        resolve({ exists: false });
      }
    }, 2000);
  });
};

function App() {
  const [input, setInput] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [existence, setExistence] = useState<TExistence | null>(null);
  const debouncedVal = useDebounce(input);
  const [loading, setLoading] = useState(false);

  // effect runs each time debouce value is updated and triggers the async function
  useEffect(() => {
    // To make sure UI shows the latest result, old request's response will not be set.
    // When using a real API with Fetch or any other library, we can make use of AbortController.
    let skip = false;
    if (isValid) {
      checkExistenceFun(debouncedVal)
        .then(resp => {
          if (!skip) setExistence(resp);
        })
        .catch(err => console.log(err))
        .finally(() => {
          setLoading(false);
        });
    }

    // This cleanup triggers every time dependency array's data is changed.
    // So previous data will not be set.
    return () => {
      skip = true;
    };
  }, [debouncedVal, isValid]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inp = e.target.value;
    setInput(inp);
    if (inp) {
      const isValidURL = isValidUrlFun(inp);
      setIsValid(isValidURL);
      if (isValidURL) {
        if (inp !== debouncedVal) {
          setLoading(true);
        } else {
          setLoading(false);
        }
      } else {
        setExistence(null);
      }
    }
  };

  return (
    <div className='main-container'>
      <div className='input-container'>
        <input className='url-input' onChange={handleChange} placeholder='Enter your URL..' />
        {input.length > 0 && (
          <div className={isValid ? 'correct-text' : 'incorrect-text'}>
            {!isValid ? 'Please enter a valid URL' : 'Is valid URL'}!
          </div>
        )}
        {isValid && (
          <div className={loading ? '' : existence?.exists ? 'correct-text' : 'incorrect-text'}>
            {loading
              ? 'loading...'
              : `${existence?.exists ? `Exists and is a ${existence.isFile ? 'file' : 'folder'}!` : 'Does not exist!'}`}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
