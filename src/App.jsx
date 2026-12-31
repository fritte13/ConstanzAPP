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
    const id = Date.now() + '-' + Math.random();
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
      const savedFam = localStorage.getItem('constanzapp_demo_family_' + familyId);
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
      const savedItems = localStorage.getItem('constanzapp_demo_list_' + familyId);
      setItems(savedItems ? JSON.parse(savedItems) : []);
      return;
    }

    const itemsCol = collection(db, 'artifacts', appId, 'public', 'data', 'list_' + familyId);
    const unsub = onSnapshot(
      itemsCol,
      (snapshot) => {
        const fetched = [];
        snapshot.forEach((d) => {
          fetched.push({ id: d.id, ...d.data() });
        });
        fetched.sort((a, b) => {
          if (a.purchased !== b.purchased) return a.purchased ? 1 : -1;
          return (b.createdAt || 0) - (a.createdAt || 0);
        });

        if (!isInitialLoadRef.current) {
          snapshot.docChanges().forEach((change) => {
            const data = change.doc.data();
            if (change.type === 'added' && data.addedByUid !== user.uid) {
              showToast((data.addedBy || 'Un familiar') + ' agregó "' + data.name + '"', 'add');
            }
            if (change.type === 'modified' && data.updatedByUid && data.updatedByUid !== user.uid) {
              if (data.purchased) {
                showToast('✅ ' + (data.purchasedBy || 'Un familiar') + ' marcó "' + data.name + '" como comprado', 'check');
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
      showToast('¡Bienvenido/a ' + name + ' a ConstanzAPP (Modo Local)!', 'check');
      return;
    }
    try {
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
        const name = displayNameInput.trim() || emailInput.split('@')[0];
        await updateProfile(cred.user, { displayName: name });
        showToast('¡Bienvenido/a ' + name + ' a ConstanzAPP!', 'check');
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
    }
    await signOut(auth);
    setFamilyId(null);
    setFamilyData(null);
  };

  const getCurrentDisplayName = () => {
    if (user?.displayName) return user.displayName;
    if (user?.email) return user.email.split('@')[0];
    return 'Integrante ' + (user?.uid?.slice(0, 4) || '');
  };
  const handleCreateFamily = async () => {
    if (!user) return;
    setFamilyError('');
    const newCode = generateInviteCode();
    const memberObj = {
      uid: user.uid,
      name: getCurrentDisplayName(),
      email: user.email || 'Usuario Invitado',
      joinedAt: Date.now()
    };
    const newFamData = {
      name: 'Familia Fritte Cárcamo',
      code: newCode,
      createdAt: Date.now(),
      createdBy: user.uid,
      members: [memberObj]
    };

    if (!hasValidFirebaseConfig || !db) {
      localStorage.setItem('constanzapp_demo_family_' + newCode, JSON.stringify(newFamData));
      setFamilyData(newFamData);
      setFamilyNameEdit(newFamData.name);
      setFamilyId(newCode);
      await saveUserPref({ familyId: newCode });
      showToast('Grupo familiar creado. Código: ' + newCode, 'check');
      return;
    }

    const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'families', newCode);
    try {
      await setDoc(famRef, newFamData);
      setFamilyId(newCode);
      await saveUserPref({ familyId: newCode });
      showToast('Grupo familiar creado. Código: ' + newCode, 'check');
    } catch (err) {
      setFamilyError('No se pudo crear el grupo familiar.');
    }
  };

  const handleJoinFamily = async (e) => {
    e.preventDefault();
    if (!user) return;
    setFamilyError('');
    const code = joinCodeInput.trim().toUpperCase();
    if (code.length < 4) {
      setFamilyError('Ingresa un código de familia válido.');
      return;
    }
    if (!hasValidFirebaseConfig || !db) {
      const saved = localStorage.getItem('constanzapp_demo_family_' + code);
      if (!saved) {
        setFamilyError('En modo local, primero crea tu grupo familiar con el botón de arriba.');
        return;
      }
      const data = JSON.parse(saved);
      setFamilyData(data);
      setFamilyId(code);
      await saveUserPref({ familyId: code });
      setJoinCodeInput('');
      showToast('Te uniste a "' + data.name + '"', 'check');
      return;
    }
    try {
      const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'families', code);
      const snap = await getDoc(famRef);
      if (!snap.exists()) {
        setFamilyError('No existe un grupo familiar con ese código.');
        return;
      }
      const data = snap.data();
      const members = data.members || [];
      const alreadyIn = members.some(m => m.uid === user.uid);
      if (!alreadyIn && members.length >= 4) {
        setFamilyError('Este grupo familiar ya alcanzó el máximo de 4 integrantes.');
        return;
      }
      if (!alreadyIn) {
        await updateDoc(famRef, {
          members: arrayUnion({
            uid: user.uid,
            name: getCurrentDisplayName(),
            email: user.email || 'Usuario Invitado',
            joinedAt: Date.now()
          })
        });
      }
      setFamilyId(code);
      await saveUserPref({ familyId: code });
      setJoinCodeInput('');
      showToast('Te uniste a "' + data.name + '"', 'check');
    } catch (err) {
      setFamilyError('Error al unirse al grupo.');
    }
  };

  const handleUpdateFamilyName = async () => {
    if (!familyId || !familyNameEdit.trim()) return;
    if (!hasValidFirebaseConfig || !db) {
      const updated = { ...familyData, name: familyNameEdit.trim() };
      setFamilyData(updated);
      localStorage.setItem('constanzapp_demo_family_' + familyId, JSON.stringify(updated));
      setIsEditingFamilyName(false);
      showToast('Nombre del grupo familiar actualizado', 'check');
      return;
    }
    try {
      const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'families', familyId);
      await updateDoc(famRef, { name: familyNameEdit.trim() });
      setIsEditingFamilyName(false);
      showToast('Nombre del grupo familiar actualizado', 'check');
    } catch (err) {
      console.error(err);
    }
  };
  const handleAddItem = async (nameOverride, catOverride) => {
    const name = (nameOverride || newItemName).trim();
    if (!name || !user) return;
    const category = catOverride || newItemCategory;

    if (!familyId) {
      showToast('Primero crea o únete a un grupo familiar en la pestaña Familia', 'info');
      setActiveTab('familia');
      return;
    }

    const priceInfo = comparePricesForCity(name, category, selectedCity);
    const newItemObj = {
      name,
      quantity: newItemQty || '1',
      note: newItemNote.trim(),
      category,
      purchased: false,
      addedBy: getCurrentDisplayName(),
      addedByUid: user.uid,
      purchasedBy: null,
      updatedByUid: user.uid,
      cheapestStore: priceInfo.cheapest.store,
      cheapestPrice: priceInfo.cheapest.price,
      createdAt: Date.now()
    };

    if (!hasValidFirebaseConfig || !db) {
      const localItem = { id: 'local-' + Date.now(), ...newItemObj };
      const nextItems = [localItem, ...items];
      setItems(nextItems);
      localStorage.setItem('constanzapp_demo_list_' + familyId, JSON.stringify(nextItems));
      if (!nameOverride) {
        setNewItemName('');
        setNewItemQty('1');
        setNewItemNote('');
        setShowAddForm(false);
      }
      showToast('"' + name + '" agregado. Más barato en ' + priceInfo.cheapest.store
  const handleActivateGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS no soportado en este dispositivo');
      return;
    }
    setGpsLoading(true);
    setGpsStatus('Buscando tu ubicación...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let closestCity = CHILE_CITIES[0];
        let minDist = Infinity;
        CHILE_CITIES.forEach((city) => {
          const d = Math.hypot(city.lat - latitude, city.lng - longitude);
          if (d < minDist) {
            minDist = d;
            closestCity = city;
          }
        });
        setSelectedCity(closestCity.name);
        saveUserPref({ city: closestCity.name });
        setGpsStatus('GPS activo • Cerca de ' + closestCity.name);
        setGpsLoading(false);
        showToast('📍 Ubicación detectada: ' + closestCity.name, 'check');
      },
      () => {
        setGpsStatus('No se otorgó permiso GPS. Elige ciudad manualmente.');
        setGpsLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const handleToggleBrowserNotif = async () => {
    if (!('Notification' in window)) {
      showToast('Este navegador no soporta notificaciones push', 'info');
      return;
    }
    if (browserNotifEnabled) {
      setBrowserNotifEnabled(false);
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setBrowserNotifEnabled(true);
      showToast('🔔 Notificaciones activadas', 'check');
    } else {
      showToast('Permiso de notificaciones denegado', 'info');
    }
  };

  const enrichedItems = useMemo(() => {
    return items.map((item) => {
      const comparison = comparePricesForCity(item.name, item.category, selectedCity);
      const qtyNum = parseFloat(item.quantity) || 1;
      return {
        ...item,
        comparison,
        estimatedLineTotal: comparison.cheapest.price * qtyNum
      };
    });
  }, [items, selectedCity]);

  const filteredItems = useMemo(() => {
    return enrichedItems.filter((item) => {
      const matchCat = filterCategory === 'todas' || item.category === filterCategory;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [enrichedItems, filterCategory, searchQuery]);

  const groupedByStore = useMemo(() => {
    const groups = {};
    filteredItems.forEach((item) => {
      const store = item.comparison.cheapest.store;
      if (!groups[store]) groups[store] = [];
      groups[store].push(item);
    });
    return groups;
  }, [filteredItems]);

  const stats = useMemo(() => {
    const total = enrichedItems.length;
    const bought = enrichedItems.filter(i => i.purchased).length;
    const totalCost = enrichedItems.reduce((acc, i) => acc + i.estimatedLineTotal, 0);
    const totalSavings = enrichedItems.reduce((acc, i) => acc + i.comparison.savings, 0);
    const pct = total === 0 ? 0 : Math.round((bought / total) * 100);
    return { total, bought, remaining: total - bought, totalCost, totalSavings, pct };
  }, [enrichedItems]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-50 text-rose-600">
        <div className="flex flex-col items-center gap-3">
          <ShoppingCart className="w-12 h-12 animate-bounce" />
          <p className="font-bold text-lg">Cargando ConstanzAPP...</p>
        </div>
      </div>
    );
  }
  return (
    <div className={`min-h-screen pb-24 transition-colors duration-300 ${theme.bg} ${theme.text}`}>
      {/* TOASTS DE NOTIFICACIÓN EN VIVO */}
      <div className="fixed top-3 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto max-w-md w-full bg-slate-900/95 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-medium backdrop-blur-md border border-white/10"
          >
            <Bell className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="flex-1">{t.message}</span>
          </div>
        ))}
      </div>

      {/* HEADER SUPERIOR */}
      <header className={`${theme.header} text-white px-4 pt-5 pb-4 rounded-b-3xl shadow-lg sticky top-0 z-30`}>
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="bg-white/20 p-2 rounded-2xl backdrop-blur-sm">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight flex items-center gap-1.5">
                  ConstanzAPP <span className="text-sm">{THEME_CONFIG[themeId].emoji}</span>
                </h1>
                <p className="text-xs text-white/85 font-medium truncate max-w-[190px]">
                  {familyData ? familyData.name : 'Sin grupo familiar'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleBrowserNotif}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
                title="Activar notificaciones"
              >
                {browserNotifEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5 opacity-75" />}
              </button>
              <button
                onClick={() => {
                  const next = !darkMode;
                  setDarkMode(next);
                  saveUserPref({ darkMode: next });
                }}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
                title="Cambiar modo claro/oscuro"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {activeTab === 'lista' && stats.total > 0 && (
            <div className="mt-3 bg-white/15 rounded-2xl p-2.5 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span>{stats.bought} de {stats.total} comprados ({stats.pct}%)</span>
                <span>Est. {formatCLP(stats.totalCost)}</span>
              </div>
              <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-500"
                  style={{ width: stats.pct + '%' }}
                />
              </div>
            </div>
          )}
        </div>
      </header>
      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">

        {!familyId && activeTab === 'lista' && (
          <div className={`p-4 rounded-2xl border ${theme.card} shadow-sm flex flex-col gap-3`}>
            <div className="flex items-start gap-3">
              <Users className={`w-6 h-6 shrink-0 mt-0.5 ${theme.accentText}`} />
              <div>
                <h2 className="font-bold text-base">¡Crea o únete a tu Familia!</h2>
                <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
                  Hasta 4 integrantes pueden compartir la misma lista en tiempo real y tachar compras al mismo tiempo.
                </p>
              </div>
            </div>
            <button
              onClick={handleCreateFamily}
              className={`w-full py-2.5 rounded-xl font-bold text-sm shadow-sm transition ${theme.primary}`}
            >
              Crear "Familia Fritte Cárcamo" ahora
            </button>
          </div>
        )}

        {/* ================= PESTAÑA: LISTA ================= */}
        {activeTab === 'lista' && (
          <>
            <div className={`p-3 rounded-2xl border ${theme.card} shadow-sm flex items-center justify-between gap-2`}>
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className={`w-4 h-4 shrink-0 ${theme.accentText}`} /> <div className="min-w-0"> <p className="text-xs font-bold truncate">Precios en {selectedCity}</p> <p className={`text-[11px] truncate ${theme.textMuted}`}>{gpsStatus}</p>
                </div>
              </div>
              <button
                onClick={handleActivateGPS}
                disabled={gpsLoading}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 ${theme.primarySoft}`}
              >
                <Navigation className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
                {gpsLoading ? 'Buscando...' : 'GPS'}
              </button>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className={`w-4 h-4 absolute left-3 top-3 ${theme.textMuted}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar en la lista..."
                  className={`w-full pl-9 pr-3 py
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => setFilterCategory('todas')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition ${
                  filterCategory === 'todas' ? theme.primary : theme.card
                }`}
              >
                Todas ({items.length})
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setFilterCategory(c.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition ${
                    filterCategory === c.id ? theme.primary : theme.card
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => setGroupByStore(!groupByStore)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 border ${
                  groupByStore ? theme.primarySoft : theme.card
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                {groupByStore ? 'Agrupado por supermercado' : 'Agrupar por más barato'}
              </button>

              {stats.bought > 0 && (
                <button
                  onClick={handleClearPurchased}
                  className="text-xs font-bold text-red-500 hover:text-red-600 flex items-center gap-1 px-2 py-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpiar comprados
                </button>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <div className={`p-8 text-center rounded-2xl border border-dashed ${theme.card}`}>
                <ShoppingCart className={`w-10 h-10 mx-auto mb-2 opacity-40 ${theme.accentText}`} />
                <p className="font-bold text-sm">Tu lista está vacía</p>
                <p className={`text-xs mt-1 ${theme.textMuted}`}>
                  Toca "Agregar" para anotar lo que falta en casa.
                </p>
              </div>
            ) : groupByStore ? (
              <div className="space-y-4">
                {Object.entries(groupedByStore).map(([storeName, storeItems]) => (
                  <div key={storeName} className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <h4 className={`text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${theme.accentText}`}>
                        <Store className="w-4 h-4" />
                        {storeName} ({storeItems.length})
                      </h4>
                      <span className={`text-xs font-bold ${theme.textMuted}`}>
                        {formatCLP(storeItems.reduce((a, b) => a + b.estimatedLineTotal, 0))}
                      </span>
                    </div>
                    {storeItems.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        theme={theme}
                        expanded={expandedItemId === item.id}
                        onToggleExpand={() => setExpandedItemId(expandedItemId === item.id ? null : item.id)}
                        onTogglePurchased={() => handleTogglePurchased(item)}
                        onDelete={() => handleDeleteItem(item.id)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className
        {/* ================= PESTAÑA: PRECIOS GPS ================= */}
        {activeTab === 'precios' && (
          <div className="space-y-4">
            <div className={`p-4 rounded-2xl border shadow-sm space-y-3 ${theme.card}`}>
              <div className="flex items-center justify-between">
                <h2 className="font-black text-base flex items-center gap-2">
                  <MapPin className={`w-5 h-5 ${theme.accentText}`} />
                  Buscador por GPS y Ciudad
                </h2>
                <button
                  onClick={() => setShowPriceTooltip(!showPriceTooltip)}
                  className={`p-1.5 rounded-full ${theme.primarySoft}`}
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>

              {showPriceTooltip && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs leading-relaxed">
                  <strong>Nota sobre precios:</strong> Los valores mostrados son <em>precios referenciales estimados</em> para comparar supermercados en Chile, listos para conectarse a una API real de supermercados en producción.
                </div>
              )}

              <button
                onClick={handleActivateGPS}
                disabled={gpsLoading}
                className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm ${theme.primary}`}
              >
                <Navigation className={`w-4 h-4 ${gpsLoading ? 'animate-spin' : ''}`} />
                {gpsLoading ? 'Detectando ubicación...' : 'Activar GPS y buscar cerca'}
              </button>

              <div>
                <label className={`text-xs font-bold block mb-1 ${theme.textMuted}`}>
                  O elige tu ciudad manualmente:
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    saveUserPref({ city: e.target.value });
                    setGpsStatus('Selección manual: ' + e.target.value);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm font-medium outline-none ${theme.input}`}
                >
                  {CHILE_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} — Región {c.region}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm flex items-center justify-between ${theme.card}`}>
              <div>
                <p className={`text-xs font-semibold ${theme.textMuted}`}>Ahorro estimado en tu lista</p>
                <p className="text-2xl font-black text-emerald-500">{formatCLP(stats.totalSavings)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
                <TrendingDown className="w-7 h-7" />
              </div>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm space-y-2.5 ${theme.card}`}>
              <h3 className="font-bold text-sm">Supermercados activos en {selectedCity}</h3>
              <div className="flex flex-wrap gap-2">
                {(CHILE_CITIES.find(c => c.name === selectedCity) || CHILE_CITIES[0]).stores.map((s) => (
                  <span key={s} className={`text-xs px-3 py-1.5 rounded-xl font-bold ${theme.badge}`}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* ================= PESTAÑA: FAMILIA & CUENTA ================= */}
        {activeTab === 'familia' && (
          <div className="space-y-4">
            {familyData ? (
              <div className={`p-4 rounded-2xl border shadow-sm space-y-3 ${theme.card}`}>
                <div className="flex items-start justify-between gap-2">
                  {isEditingFamilyName ? (
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        value={familyNameEdit}
                        onChange={(e) => setFamilyNameEdit(e.target.value)}
                        className={`flex-1 px-3 py-1.5 rounded-xl border text-sm font-bold ${theme.input}`}
                      />
                      <button
                        onClick={handleUpdateFamilyName}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${theme.primary}`}
                      >
                        Guardar
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Grupo Familiar</p>
                        <h2 className="text-lg font-black">{familyData.name}</h2>
                      </div>
                      <button
                        onClick={() => setIsEditingFamilyName(true)}
                        className={`p-2 rounded-xl ${theme.primarySoft}`}
                        title="Editar nombre del grupo"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <div className={`p-3 rounded-xl flex items-center justify-between ${theme.primarySoft}`}>
                  <div>
                    <p className="text-[11px] font-bold opacity-80">Código para invitar (máx. 4)</p>
                    <p className="text-xl font-black tracking-widest">{familyData.code}</p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(familyData.code);
                      showToast('Código copiado al portapapeles', 'check');
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${theme.primary}`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar
                  </button>
                </div>

                <div>
                  <p className={`text-xs font-bold mb-2 ${theme.textMuted}`}>
                    Integrantes ({familyData.members?.length || 1}/4)
                  </p>
                  <div className="space-y-2">
                    {(familyData.members || []).map((m, idx) => (
                      <div key={m.uid || idx} className={`p-2.5 rounded-xl border flex items-center gap-3 ${theme.card}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${theme.primary}`}>
                          {(m.name || 'U')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold truncate">
                            {m.name} {m.uid === user?.uid && <span className="text-[10px] opacity-60">(Tú)</span>}
                          </p>
                          <p className={`text-[11px] truncate ${theme.textMuted}`}>{m.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`p-4 rounded-2xl border shadow-sm space-y-3 ${theme.card}`}>
                <h2 className="font-black text-base">Unirse o crear Familia</h2>
                <button
                  onClick={handleCreateFamily}
                  className={`w-full py-2.5 rounded-xl font-bold text-sm ${theme.primary}`}
                >
                  Crear nuevo grupo familiar
                </button>
                <div className="text-center text-xs font-bold opacity-50">— O —</div>
                <form onSubmit={handleJoinFamily} className="flex gap-2">
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="Código de 6 letras"
                    className={`flex-1 px-3 py-2 rounded-xl border text-sm uppercase font-bold ${theme.input}`}
                  />
                  <button
                    type="submit"
                    className={`px-4 py-2 rounded-xl font-bold text-sm ${theme.primary}`}
                  >
                    Unirme
                  </button>
                </form>
                {familyError && <p className="text-xs text-red-500 font-semibold">{familyError}</p>}
              </div>
            )}
            <div className={`p-4 rounded-2xl border shadow-sm space-y-3 ${theme.card}`}>
              <h3 className="font-bold text-sm flex items-center gap-2">
                <UserPlus className={`w-4 h-4 ${theme.accentText}`} />
                Tu cuenta (Email y Contraseña)
              </h3>
              {user && !user.isAnonymous ? (
                <div className="space-y-3">
                  <div className="text-sm">
                    <p className="font-bold">{user.displayName || 'Usuario registrado'}</p>
                    <p className={`text-xs ${theme.textMuted}`}>{user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full py-2 rounded-xl border border-red-500/40 text-red-500 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    Cerrar sesión
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEmailAuth} className="space-y-2.5">
                  <div className="flex gap-2 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`flex-1 py-1.5 rounded-lg border ${authMode === 'login' ? theme.primary : theme.card}`}
                    >
                      Iniciar sesión
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('register')}
                      className={`flex-1 py-1.5 rounded-lg border ${authMode === 'register' ? theme.primary : theme.card}`}
                    >
                      Registrarme
                    </button>
                  </div>
                  {authMode === 'register' && (
                    <input
                      type="text"
                      value={displayNameInput}
                      onChange={(e) => setDisplayNameInput(e.target.value)}
                      placeholder="Tu nombre (ej: Constanza)"
                      className={`w-full px-3 py-2 rounded-xl border text-sm ${theme.input}`}
                    />
                  )}
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Correo electrónico"
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${theme.input}`}
                  />
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Contraseña (mín. 6 caracteres)"
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${theme.input}`}
                  />
                  {authError && <p className="text-xs text-red-500 font-semibold">{authError}</p>}
                  <button
                    type="submit"
                    className={`w-full py-2.5 rounded-xl font-bold text-sm ${theme.primary}`}
                  >
                    {authMode === 'login' ? 'Entrar con mi cuenta' : 'Crear cuenta persistente'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ================= PESTAÑA: TEMA ================= */}
        {activeTab === 'tema' && (
          <div className="space-y-4">
            <div className={`p-4 rounded-2xl border shadow-sm space-y-3 ${theme.card}`}>
              <h2 className="font-black text-base flex items-center gap-2">
                <Palette className={`w-5 h-5 ${theme.accentText}`} />
                Personaliza el entorno
              </h2>
              <p className={`text-xs ${theme.textMuted}`}>
                Elige el estilo que más te guste para tu ConstanzAPP.
              </p>

              <div className="space-y-2.5">
                {Object.values(THEME_CONFIG).map((t) => {
                  const active = themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        setThemeId(t.id);
                        saveUserPref({ themeId: t.id });
                        showToast('Tema cambiado a ' + t.name, 'info');
                      }}
                      className={`w-full p-3.5 rounded-2xl border-2 flex items-center justify-between transition ${
                        active ? `${theme.borderActive}${theme.primarySoft}` : theme.card
                      }`}
                    >
                      <div className="flex items-center gap-3 text-left">
                        <span className="text-2xl">{t.emoji}</span>
                        <div>
                          <p className="font-bold text-sm">{t.name}</p>
                          <p className={`text-xs ${theme.textMuted}`}>{t.desc}</p>
                        </div>
                      </div>
                      {active && <CheckCircle2 className={`w-5 h-5 ${theme.accentText}`} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm flex items-center justify-between ${theme.card}`}>
              <div className="flex items-center gap-3">
                {darkMode ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
                <div>
                  <p className="font-bold text-sm">Modo {darkMode ? 'Oscuro' : 'Claro'}</p>
                  <p className={`text-xs ${theme.textMuted}`}>Cuida tu vista de día o de noche</p>
                </div>
              </div>
              <button
                onClick={() => {
                  const next = !darkMode;
                  setDarkMode(next);
                  saveUserPref({ darkMode: next });
                }}
                className={`px-4 py-2 rounded-xl font-bold text-xs ${theme.primary}`}
              >
                Cambiar a {darkMode ? 'Claro' : 'Oscuro'}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* BARRA DE NAVEGACIÓN INFERIOR */}
      <nav className={`fixed bottom-0 left-0 right-0 border-t ${theme.card} backdrop-blur-lg z-40 px-2 py-2`}>
        <div className="max-w-lg mx-auto grid grid-cols-4 gap-1">
          {[
            { id: 'lista', label: 'Lista', icon: ShoppingCart },
            { id: 'precios', label: 'Precios GPS', icon: MapPin },
            { id: 'familia', label: 'Familia', icon: Users },
            { id: 'tema', label: 'Tema', icon: Palette }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                  isActive ? theme.navActive : `${theme.textMuted} hover:opacity-80`
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[11px] font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

// --- SUBCOMPONENTE: TARJETA DE PRODUCTO ---
function ItemCard({ item, theme, expanded, onToggleExpand, onTogglePurchased, onDelete }) {
  const catObj = CATEGORIES.find(c => c.id === item.category) || CATEGORIES[3];
  const CatIcon = catObj.icon;

  return (
    <div
      className={`rounded-2xl border shadow-sm transition-all overflow-hidden ${theme.card} ${
        item.purchased ? 'opacity-60' : ''
      }`}
    >
      <div className="p-3 flex items-center gap-3">
        <button
          onClick={onTogglePurchased}
          className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition ${
            item.purchased
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : `border-slate-300 dark:border-slate-600`
          }`}
          aria-label="Marcar como comprado"
        >
          {item.purchased && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        <div className="flex-1 min-w-0" onClick={onToggleExpand}>
          <div className="flex items-center gap-1.5">
            <span className={`font-bold text-sm truncate ${item.purchased ? 'line-through' : ''}`}>
              {item.quantity && item.quantity !== '1' ? item.quantity + 'x ' : ''}
              {item.name}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5 mt-1">
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${catObj.color}`}>
              <CatIcon class
