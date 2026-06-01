import { useEffect, useState } from 'react';

const useDebounce = (inputVal: string, delay = 500) => {
  const [deboucedVal, setDeboucedVal] = useState(inputVal);

  useEffect(() => {
    const timeout = setTimeout(() => setDeboucedVal(inputVal), delay);
    return () => clearTimeout(timeout);
  }, [delay, inputVal]);

  return deboucedVal;
};

export default useDebounce;
