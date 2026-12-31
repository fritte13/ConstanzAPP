```react
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  arrayUnion,
  getDoc
} from 'firebase/firestore';
import {
  ShoppingCart,
  MapPin,
  Users,
  Palette,
  Plus,
  Check,
  Trash2,
  Bell,
  BellOff,
  Search,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  Copy,
  Edit3,
  ChevronDown,
  ChevronUp,
  Store,
  Info,
  X,
  UserPlus,
  Navigation,
  ShoppingBag,
  SprayCan,
  Bath,
  Package,
  AlertCircle,
  CheckCircle2,
  TrendingDown,
  Filter
} from 'lucide-react';

// --- INICIALIZACIÓN DE FIREBASE (Con respaldo automático a Modo Demo Local) ---
const hasValidFirebaseConfig =
  typeof __firebase_config !== 'undefined' &&
  __firebase_config &&
  JSON.parse(__firebase_config)?.apiKey &&
  JSON.parse(__firebase_config)?.apiKey !== 'demo-key';

let app = null;
let auth = null;
let db = null;

if (hasValidFirebaseConfig) {
  const firebaseConfig = JSON.parse(__firebase_config);
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}
const appId = typeof __app_id !== 'undefined' ? __app_id : 'constanzapp-family';

// --- CONFIGURACIÓN DE TEMAS (Mujer, Hombre, Niño + Claro/Oscuro) ---
const THEME_CONFIG = {
  mujer: {
    id: 'mujer',
    name: 'Mujer',
    emoji: '🌸',
    desc: 'Cálido, elegante y acogedor',
    light: {
      bg: 'bg-rose-50/60',
      card: 'bg-white border-rose-100',
      header: 'bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500',
      primary: 'bg-rose-500 hover:bg-rose-600 text-white',
      primarySoft: 'bg-rose-100 text-rose-700',
      accentText: 'text-rose-600',
      borderActive: 'border-rose-500',
      ring: 'focus:ring-rose-400',
      navActive: 'text-rose-600 bg-rose-50',
      badge: 'bg-purple-100 text-purple-700',
      progress: 'bg-gradient-to-r from-rose-500 to-purple-500',
      text: 'text-slate-800',
      textMuted: 'text-slate-500',
      input: 'bg-rose-50/50 border-rose-200 text-slate-800'
    },
    dark: {
      bg: 'bg-slate-950',
      card: 'bg-slate-900 border-rose-900/40',
      header: 'bg-gradient-to-r from-rose-900 via-pink-900 to-purple-900',
      primary: 'bg-rose-600 hover:bg-rose-500 text-white',
      primarySoft: 'bg-rose-950 text-rose-300',
      accentText: 'text-rose-400',
      borderActive: 'border-rose-500',
      ring: 'focus:ring-rose-500',
      navActive: 'text-rose-400 bg-rose-950/60',
      badge: 'bg-purple-950 text-purple-300',
      progress: 'bg-gradient-to-r from-rose-500 to-purple-400',
      text: 'text-slate-100',
      textMuted: 'text-slate-400',
      input: 'bg-slate-800 border-slate-700 text-slate-100'
    }
  },
  hombre: {
    id: 'hombre',
    name: 'Hombre',
    emoji: '🌲',
    desc: 'Sobrio, moderno y ejecutivo',
    light: {
      bg: 'bg-slate-100',
      card: 'bg-white border-slate-200',
      header: 'bg-gradient-to-r from-slate-800 via-slate-700 to-emerald-700',
      primary: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      primarySoft: 'bg-emerald-50 text-emerald-700',
      accentText: 'text-emerald-700',
      borderActive: 'border-emerald-600',
      ring: 'focus:ring-emerald-500',
      navActive: 'text-emerald-700 bg-emerald-50',
      badge: 'bg-slate-200 text-slate-700',
      progress: 'bg-gradient-to-r from-slate-700 to-emerald-500',
      text: 'text-slate-800',
      textMuted: 'text-slate-500',
      input: 'bg-slate-50 border-slate-300 text-slate-800'
    },
    dark: {
      bg: 'bg-slate-950',
      card: 'bg-slate-900 border-slate-800',
      header: 'bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950',
      primary: 'bg-emerald-600 hover:bg-emerald-500 text-white',
      primarySoft: 'bg-emerald-950/70 text-emerald-300',
      accentText: 'text-emerald-400',
      borderActive: 'border-emerald-500',
      ring: 'focus:ring-emerald-500',
      navActive: 'text-emerald-400 bg-emerald-950/60',
      badge: 'bg-slate-800 text-slate-300',
      progress: 'bg-gradient-to-r from-emerald-600 to-teal-400',
      text: 'text-slate-100',
      textMuted: 'text-slate-400',
      input: 'bg-slate-800 border-slate-700 text-slate-100'
    }
  },
  nino: {
    id: 'nino',
    name: 'Niño / Divertido',
    emoji: '🚀',
    desc: 'Alegre, colorido y dinámico',
    light: {
      bg: 'bg-sky-50/70',
      card: 'bg-white border-sky-200',
      header: 'bg-gradient-to-r from-sky-500 via-cyan-500 to-amber-400',
      primary: 'bg-sky-500 hover:bg-sky-600 text-white',
      primarySoft: 'bg-amber-100 text-amber-800',
      accentText: 'text-sky-600',
      borderActive: 'border-sky-500',
      ring: 'focus:ring-amber-400',
      navActive: 'text-sky-600 bg-sky-100',
      badge: 'bg-amber-100 text-amber-800',
      progress: 'bg-gradient-to-r from-sky-400 via-amber-400 to-orange-400',
      text: 'text-slate-800',
      textMuted: 'text-slate-500',
      input: 'bg-sky-50/50 border-sky-200 text-slate-800'
    },
    dark: {
      bg: 'bg-slate-950',
      card: 'bg-slate-900 border-sky-900/50',
      header: 'bg-gradient-to-r from-sky-900 via-cyan-900 to-amber-800',
      primary: 'bg-sky-500 hover:bg-sky-400 text-white',
      primarySoft: 'bg-amber-950/60 text-amber-300',
      accentText: 'text-sky-400',
      borderActive: 'border-sky-400',
      ring: 'focus:ring-amber-500',
      navActive: 'text-sky-400 bg-sky-950/60',
      badge: 'bg-amber-950 text-amber-300',
      progress: 'bg-gradient-to-r from-sky-400 to-amber-400',
      text: 'text-slate-100',
      textMuted: 'text-slate-400',
      input: 'bg-slate-800 border-slate-700 text-slate-100'
    }
  }
};

// --- CATEGORÍAS ---
const CATEGORIES = [
  { id: 'aseo', label: 'Útiles de aseo', icon: SprayCan, color: 'text-cyan-500 bg-cyan-500/10' },
  { id: 'bano', label: 'Baño e higiene', icon: Bath, color: 'text-purple-500 bg-purple-500/10' },
  { id: 'mercaderia', label: 'Mercadería', icon: ShoppingBag, color: 'text-amber-500 bg-amber-500/10' },
  { id: 'otros', label: 'Otros', icon: Package, color: 'text-emerald-500 bg-emerald-500/10' }
];

// --- CIUDADES DE CHILE Y SUPERMERCADOS DISPONIBLES ---
const CHILE_CITIES = [
  {
    name: 'Queilén',
    region: 'Los Lagos',
    lat: -42.885,
    lng: -73.473,
    stores: ['Mayorista 10', 'Unimarc Castro', 'Líder Castro', 'Supermercado Local']
  },
  {
    name: 'Castro',
    region: 'Los Lagos',
    lat: -42.482,
    lng: -73.764,
    stores: ['Líder', 'Unimarc', 'Mayorista 10', 'Santa Isabel']
  },
  {
    name: 'Puerto Montt',
    region: 'Los Lagos',
    lat: -41.471,
    lng: -72.936,
    stores: ['Líder', 'Jumbo', 'Unimarc', 'Santa Isabel', 'Mayorista 10']
  },
  {
    name: 'Osorno',
    region: 'Los Lagos',
    lat: -40.573,
    lng: -73.133,
    stores: ['Líder', 'Jumbo', 'Unimarc', 'Tottus', 'Alvi / Mayorista']
  },
  {
    name: 'Santiago',
    region: 'Metropolitana',
    lat: -33.448,
    lng: -70.669,
    stores: ['Líder', 'Jumbo', 'Tottus', 'Unimarc', 'Santa Isabel', 'Alvi']
  },
  {
    name: 'Valparaíso',
    region: 'Valparaíso',
    lat: -33.047,
    lng: -71.612,
    stores: ['Líder', 'Jumbo', 'Unimarc', 'Santa Isabel', 'Tottus']
  },
  {
    name: 'Concepción',
    region: 'Biobío',
    lat: -36.827,
    lng: -73.049,
    stores: ['Líder', 'Jumbo', 'Unimarc', 'Tottus', 'Mayorista 10']
  }
];

// --- PRODUCTOS RÁPIDOS COMUNES ---
const QUICK_ITEMS = [
  { name: 'Cloro 1L', category: 'aseo', basePrice: 1290 },
  { name: 'Lavalozas', category: 'aseo', basePrice: 1990 },
  { name: 'Detergente líquido', category: 'aseo', basePrice: 6490 },
  { name: 'Confort 12 rollos', category: 'bano', basePrice: 4990 },
  { name: 'Pasta dental', category: 'bano', basePrice: 1890 },
  { name: 'Shampoo', category: 'bano', basePrice: 3490 },
  { name: 'Arroz 1kg', category: 'mercaderia', basePrice: 1490 },
  { name: 'Aceite 1L', category: 'mercaderia', basePrice: 2190 },
  { name: 'Leche entera 1L', category: 'mercaderia', basePrice: 1150 },
  { name: 'Pan de molde', category: 'mercaderia', basePrice: 2290 }
];

// --- FUNCIONES AUXILIARES ---
function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(amount || 0);
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function comparePricesForCity(itemName, category, cityName) {
  const city = CHILE_CITIES.find((c) => c.name === cityName) || CHILE_CITIES[0];
  const baseByCat = { aseo: 2200, bano: 2800, mercaderia: 1900, otros: 2500 };
  const quickMatch = QUICK_ITEMS.find((q) =>
    itemName.toLowerCase().includes(q.name.toLowerCase().split(' ')[0])
  );
  const basePrice = quickMatch ? quickMatch.basePrice : baseByCat[category] || 2000;

  let hash = 0;
  const seedStr = itemName.toLowerCase() + '-' + city.name;

  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 10000;
  }

  const all = city.stores
    .map((store, idx) => {
      const storeVariance = ((hash + idx * 17) % 25) - 10; // -10% a +14%
      const rawPrice = basePrice * (1 + storeVariance / 100);
      const roundedPrice = Math.max(490, Math.round(rawPrice / 10) * 10);
      return { store, price: roundedPrice };
    })
    .sort((a, b) => a.price - b.price);

  const cheapest = all[0];
  const mostExpensive = all[all.length - 1];
  const savings = Math.max(0, mostExpensive.price - cheapest.price);

  return { city: city.name, cheapest, all, savings };
}

export default function App() {
  // Estados de autenticación y usuario
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Estados de navegación y tema
  const [activeTab, setActiveTab] = useState('lista');
  const [themeId, setThemeId] = useState('mujer');
  const [darkMode, setDarkMode] = useState(false);

  // Estados de familia
  const [familyId, setFamilyId] = useState(null);
  const [familyData, setFamilyData] = useState(null);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [familyError, setFamilyError] = useState('');
  const [isEditingFamilyName, setIsEditingFamilyName] = useState(false);
  const [familyNameEdit, setFamilyNameEdit] = useState('Familia Fritte Cárcamo');

  // Estados de lista de compras
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('todas');
  const [groupByStore, setGroupByStore] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');
  const [newItemCategory, setNewItemCategory] = useState('aseo');
  const [newItemNote, setNewItemNote] = useState('');

  // Estados de GPS y ubicación
  const [selectedCity, setSelectedCity] = useState('Osorno');
  const [gpsStatus, setGpsStatus] = useState('Selección manual: Osorno');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [showPriceTooltip, setShowPriceTooltip] = useState(false);

  // Estados de notificaciones
  const [toasts, setToasts] = useState([]);
  const [browserNotifEnabled, setBrowserNotifEnabled] = useState(false);
  const isInitialLoadRef = useRef(true);
  const prevItemsRef = useRef([]);

  const theme = THEME_CONFIG[themeId][darkMode ? 'dark' : 'light'];

  const showToast = (message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
    if (browserNotifEnabled && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('ConstanzAPP', { body: message });
      } catch {
        // Ignorar si el navegador bloquea la notificación
      }
    }
  };

  // --- 1. AUTENTICACIÓN INICIAL (REGLA 3 + Modo Demo Local) ---
  useEffect(() => {
    if (!hasValidFirebaseConfig || !auth) {
      // Modo demo local sin errores de Firebase
      const savedUser = localStorage.getItem('constanzapp_demo_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        const guest = {
          uid: 'demo-user-1',
          displayName: 'Constanza',
          email: null,
          isAnonymous: true
        };
        setUser(guest);
        localStorage.setItem('constanzapp_demo_user', JSON.stringify(guest));
      }
      setAuthLoading(false);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error en auth inicial:', err);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- 2. ESCUCHAR PERFIL DE USUARIO Y FAMILIA ---
  useEffect(() => {
    if (!user) return;
    if (!hasValidFirebaseConfig || !db) {
      const savedPref = localStorage.getItem('constanzapp_demo_pref');
      if (savedPref) {
        const data = JSON.parse(savedPref);
        if (data.familyId) setFamilyId(data.familyId);
        if (data.themeId && THEME_CONFIG[data.themeId]) setThemeId(data.themeId);
        if (typeof data.darkMode === 'boolean') setDarkMode(data.darkMode);
        if (data.city) setSelectedCity(data.city);
      }
      return;
    }
    const userDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsub = onSnapshot(
      userDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.familyId) setFamilyId(data.familyId);
          if (data.themeId && THEME_CONFIG[data.themeId]) setThemeId(data.themeId);
          if (typeof data.darkMode === 'boolean') setDarkMode(data.darkMode);
          if (data.city) setSelectedCity(data.city);
        }
      },
      (err) => console.error('Error leyendo perfil:', err)
    );
    return () => unsub();
  }, [user]);

  // --- 3. ESCUCHAR DATOS DEL GRUPO FAMILIAR ---
  useEffect(() => {
    if (!user || !familyId) return;
    if (!hasValidFirebaseConfig || !db) {
      const savedFam = localStorage.getItem(`constanzapp_demo_family_${familyId}`);
      if (savedFam) {
        const data = JSON.parse(savedFam);
        setFamilyData(data);
        setFamilyNameEdit(data.name || 'Familia Fritte Cárcamo');
      }
      return;
    }
    const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'families', familyId);
    const unsub = onSnapshot(
      famRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setFamilyData(data);
          setFamilyNameEdit(data.name || 'Familia Fritte Cárcamo');
        }
      },
      (err) => console.error('Error leyendo familia:', err)
    );
    return () => unsub();
  }, [user, familyId]);

  // --- 4. ESCUCHAR LISTA DE COMPRAS EN TIEMPO REAL + NOTIFICACIONES ---
  useEffect(() => {
    if (!user || !familyId) {
      setItems([]);
      return;
    }
    if (!hasValidFirebaseConfig || !db) {
      const savedItems = localStorage.getItem(`constanzapp_demo_list_${familyId}`);
      setItems(savedItems ? JSON.parse(savedItems) : []);
      return;
    }

    const itemsCol = collection(db, 'artifacts', appId, 'public', 'data', `list_${familyId}`);
    const unsub = onSnapshot(
      itemsCol,
      (snapshot) => {
        const fetched = [];
        snapshot.forEach((d) => {
          fetched.push({ id: d.id, ...d.data() });
        });
        // Ordenar en memoria (Regla 2)
        fetched.sort((a, b) => {
          if (a.purchased !== b.purchased) return a.purchased ? 1 : -1;
          return (b.createdAt || 0) - (a.createdAt || 0);
        });

        // Detectar cambios hechos por otros miembros para notificar
        if (!isInitialLoadRef.current) {
          snapshot.docChanges().forEach((change) => {
            const data = change.doc.data();
            if (change.type === 'added' && data.addedByUid !== user.uid) {
              showToast(`${data.addedBy || 'Un familiar'} agregó "${data.name}"`, 'add');
            }
            if (change.type === 'modified' && data.updatedByUid && data.updatedByUid !== user.uid) {
              if (data.purchased) {
                showToast(`✅ ${data.purchasedBy || 'Un familiar'} marcó "${data.name}" como comprado`, 'check');
              }
            }
          });
        } else {
          isInitialLoadRef.current = false;
        }

        prevItemsRef.current = fetched;
        setItems(fetched);
      },
      (err) => console.error('Error escuchando lista:', err)
    );

    return () => {
      unsub();
      isInitialLoadRef.current = true;
    };
  }, [user, familyId, browserNotifEnabled]);

  // Guardar preferencias de tema / ciudad en perfil
  const saveUserPref = async (patch) => {
    if (!user) return;
    if (!hasValidFirebaseConfig || !db) {
      const current = JSON.parse(localStorage.getItem('constanzapp_demo_pref') || '{}');
      localStorage.setItem('constanzapp_demo_pref', JSON.stringify({ ...current, ...patch }));
      return;
    }
    try {
      const userDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
      await setDoc(userDocRef, patch, { merge: true });
    } catch (e) {
      console.error('Error guardando preferencia:', e);
    }
  };

  // --- MANEJO DE EMAIL/PASSWORD LOGIN & REGISTRO ---
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!hasValidFirebaseConfig || !auth) {
      const name = displayNameInput.trim() || emailInput.split('@')[0] || 'Usuario';
      const demoUser = {
        uid: 'demo-user-1',
        displayName: name,
        email: emailInput.trim(),
        isAnonymous: false
      };
      setUser(demoUser);
      localStorage.setItem('constanzapp_demo_user', JSON.stringify(demoUser));
      showToast(`¡Bienvenido/a ${name} a ConstanzAPP (Modo Local)!`, 'check');
      return;
    }
    try {
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
        const name = displayNameInput.trim() || emailInput.split('@')[0];
        await updateProfile(cred.user, { displayName: name });
        showToast(`¡Bienvenido/a ${name} a ConstanzAPP!`, 'check');
      } else {
        await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
        showToast('Sesión iniciada correctamente', 'check');
      }
    } catch (err) {
      setAuthError('Verifica tu correo y contraseña (mínimo 6 caracteres).');
    }
  };

  const handleLogout = async () => {
    if (!hasValidFirebaseConfig || !auth) {
      const guest = { uid: 'demo-user-1', displayName: 'Invitado', email: null, isAnonymous: true };
      setUser(guest);
      localStorage.setItem('constanzapp_demo_user', JSON.stringify(guest));
      setFamilyId(null);
      setFamilyData(null);
      return;
   
