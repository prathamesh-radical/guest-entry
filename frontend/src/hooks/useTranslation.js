import { useCallback, useContext } from 'react';
import { MyContext } from '../context/ContextProvider';
import { translate } from '../utils/translations';

export default function useTranslation() {
  const { appLanguage } = useContext(MyContext);
  return useCallback((message, values) => translate(appLanguage, message, values), [appLanguage]);
}
