import React, { useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import RutTable from './components/RutTable';
import RutAgeEstimator from './components/RutAgeEstimator';
import RutValidator from './components/RutValidator';
import Footer from './components/Footer';
import { generateRut, calculateDV } from './utils/rutUtils';

const generateRandomEmail = (domain?: string): string => {
  const letters = Array.from({ length: 2 }, () =>
    String.fromCharCode(97 + Math.floor(Math.random() * 26))
  ).join('');
  const numbers = Math.floor(1000 + Math.random() * 9000); // 4 dígitos
  const emailDomain = domain ?? `${Math.floor(10 + Math.random() * 90)}.cl`;
  return `${letters}${numbers}@${emailDomain}`;
};

const generateRandomEmails = (count: number): string[] => {
  const half = Math.floor(count / 2);
  const emails = [
    ...Array.from({ length: half }, () => generateRandomEmail('gmail.com')),
    ...Array.from({ length: count - half }, () => generateRandomEmail()),
  ];
  return emails.sort(() => Math.random() - 0.5);
};

const tabs = [
  { id: 'ruts', label: 'Tabla de RUTs' },
  { id: 'edad', label: 'Estimador de edad' },
  { id: 'validar', label: 'Validador de RUT' },
];

const App: React.FC = () => {
  const [rutsByPrefix, setRutsByPrefix] = useState<Record<number, string[]>>({
    8: [],
    15: [],
    18: [],
    20: [],
    22: [],
    25: [],
  });
  const [usedRuts, setUsedRuts] = useState<string[]>([]);
  const [randomNumbers, setRandomNumbers] = useState<number[]>([]);
  const [randomEmails, setRandomEmails] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [copyToastVisible, setCopyToastVisible] = useState(false);
  const copyToastTimeoutRef = useRef<number | null>(null);

  const generateRutList = () => {
    const prefixes = [8, 15, 18, 20, 22, 25];
    const newRuts: Record<number, string[]> = {};
    const newRandoms: number[] = Array.from({ length: 10 }, () =>
      Math.floor(980000000 + Math.random() * 10000000)
    );
    const newEmails: string[] = generateRandomEmails(10);

    prefixes.forEach((prefix) => {
      newRuts[prefix] = Array.from({ length: 10 }, () => {
        if (prefix === 20) {
          // Generar un RUT con el prefijo 20 y DV fijo en 0
          let rut;
          do {
            const baseRut = prefix * 1000000 + Math.floor(Math.random() * 1000000);
            rut = `${baseRut}-${calculateDV(baseRut)}`;
          } while (!rut.endsWith('-0')); // Asegurar que termine en -0
          return rut;
        }
        if (prefix === 22) {
          // Generar un RUT con el prefijo 22 y DV fijo en 8
          let rut;
          do {
            const baseRut = prefix * 1000000 + Math.floor(Math.random() * 1000000);
            rut = `${baseRut}-${calculateDV(baseRut)}`;
          } while (!rut.endsWith('-8')); // Asegurar que termine en -8
          return rut;
        }
        if (prefix === 18) {
          // Generar un RUT con el prefijo 18 y DV fijo en 1
          let rut;
          do {
            const baseRut = prefix * 1000000 + Math.floor(Math.random() * 1000000);
            rut = `${baseRut}-${calculateDV(baseRut)}`;
          } while (!rut.endsWith('-1')); // Asegurar que termine en -1
          return rut;
        }
        return generateRut(prefix);
      });
    });

    setRutsByPrefix(newRuts);
    setRandomNumbers(newRandoms);
    setRandomEmails(newEmails);
    setUsedRuts([]); // Resetear RUTs usados
  };

  useEffect(() => {
    generateRutList();

    return () => {
      if (copyToastTimeoutRef.current) {
        window.clearTimeout(copyToastTimeoutRef.current);
      }
    };
  }, []);

  const copyToClipboard = (rut: string) => {
    navigator.clipboard.writeText(rut).then(() => {
      setUsedRuts((prev) => [...prev, rut]);
      setCopyToastVisible(false);

      if (copyToastTimeoutRef.current) {
        window.clearTimeout(copyToastTimeoutRef.current);
      }

      window.requestAnimationFrame(() => {
        setCopyToastVisible(true);
      });

      copyToastTimeoutRef.current = window.setTimeout(() => {
        setCopyToastVisible(false);
        copyToastTimeoutRef.current = null;
      }, 1100);
    });
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = (currentIndex + tabs.length - 1) % tabs.length;
        break;
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveTab(tabs[nextIndex].id);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex].focus();
  };

  return (
    <div className="font-sans text-gray-800 bg-gray-100 min-h-screen relative">
      <Header />
      <main className="p-6">
        <div
          role="tablist"
          aria-label="Herramientas de RUT"
          onKeyDown={handleTabKeyDown}
          className={`mx-auto grid max-w-xl grid-cols-3 gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm ${activeTab !== 'ruts' ? 'mb-6' : ''}`}
        >
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              aria-controls={`panel-${id}`}
              tabIndex={activeTab === id ? 0 : -1}
              onClick={() => setActiveTab(id)}
              className="rounded-lg px-2 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-selected:bg-blue-700 aria-selected:text-white sm:px-4"
            >
              {label}
            </button>
          ))}
        </div>
        <section
          id="panel-ruts"
          role="tabpanel"
          aria-labelledby="tab-ruts"
          hidden={activeTab !== 'ruts'}
          className="relative mx-auto w-fit max-w-full pt-8"
        >
          <button
            type="button"
            aria-label="Regenerar datos"
            title="Regenerar datos"
            onClick={generateRutList}
            className="group absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue-700 text-white shadow-md transition-colors hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-active:rotate-45"
            >
              <path d="M20 4v5h-5M20 9a8 8 0 1 0 .1 6" />
            </svg>
          </button>
          <RutTable
            rutsByPrefix={rutsByPrefix}
            usedRuts={usedRuts}
            randomNumbers={randomNumbers}
            randomEmails={randomEmails}
            onCopy={copyToClipboard}
          />
        </section>
        <section
          id="panel-edad"
          role="tabpanel"
          aria-labelledby="tab-edad"
          hidden={activeTab !== 'edad'}
          className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-5 sm:p-6"
        >
          <RutAgeEstimator />
        </section>
        <section
          id="panel-validar"
          role="tabpanel"
          aria-labelledby="tab-validar"
          hidden={activeTab !== 'validar'}
          className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-5 sm:p-6"
        >
          <RutValidator />
        </section>
      </main>
      <Footer />
      <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none" aria-hidden="true">
        <span className={copyToastVisible ? 'copy-toast-message copy-toast-message--active' : 'copy-toast-message'}>
          Copiado
        </span>
      </div>
    </div>
  );
};

export default App;
