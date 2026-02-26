import React, { useState, useEffect } from "react";
import {
  Flame,
  Snowflake,
  X as XIcon,
  Crosshair,
  Database,
  BookOpen,
  Activity,
  Heart,
  Star,
  Coins,
  Store,
  LayoutDashboard,
  Gamepad2,
  Coffee,
  Ticket,
  AlertCircle,
  Plus,
  Edit2,
  CheckCircle2,
  UserCircle,
  FlaskConical,
  Trash2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Mail,
  Lock,
} from "lucide-react";

// --- INTEGRACIÓN DE FIREBASE PARA GUARDADO DE DATOS ---
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { getFirestore, doc, setDoc, onSnapshot } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCjp_pei0ZSlPFeIkkYU9oPsXSqiO49-JA",
  authDomain: "data-de-gamer.firebaseapp.com",
  projectId: "data-de-gamer",
  storageBucket: "data-de-gamer.firebasestorage.app",
  messagingSenderId: "406990322234",
  appId: "1:406990322234:web:bb83e277526df61d951303",
  measurementId: "G-QN1Z96GN2Q",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "data-de-gamer";

const App = () => {
  const days = ["L", "M", "X", "J", "V", "S", "D"];
  const currentDayIndex =
    new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

  // --- ESTADOS DE AUTENTICACIÓN Y CARGA ---
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");

  // --- ESTADOS DEL JUGADOR ---
  const [activeTab, setActiveTab] = useState("board");
  const [activeDay, setActiveDay] = useState(currentDayIndex);

  // Sistema de Semanas
  const [currentWeek, setCurrentWeek] = useState(1);
  const [evaluatedWeeks, setEvaluatedWeeks] = useState({
    1: Array(7).fill(false),
  });

  // Perfil
  const [profile, setProfile] = useState({
    name: "PLAYER SYSTEM",
    avatarUrl: "",
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Stats
  const [hp, setHp] = useState(100);
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [systemMsg, setSystemMsg] = useState(null);

  // --- LÓGICA DE NIVELES ---
  const getLevelData = (totalXp) => {
    let lvl = 1;
    let xpNeeded = 100;
    let current = totalXp;
    while (current >= xpNeeded) {
      current -= xpNeeded;
      lvl++;
      xpNeeded = lvl * 50 + 50;
    }
    return { level: lvl, currentXpInLevel: current, xpNeededForNext: xpNeeded };
  };

  const levelData = getLevelData(xp);
  const xpProgress =
    (levelData.currentXpInLevel / levelData.xpNeededForNext) * 100;

  // --- DATOS DINÁMICOS ---
  const [shopItems, setShopItems] = useState([
    {
      id: 1,
      name: "Poción de Vida (+50 HP)",
      cost: 5,
      icon: FlaskConical,
      color: "text-rose-400",
      isPotion: true,
    },
    {
      id: 2,
      name: "Juego de hasta $10",
      cost: 40,
      icon: Gamepad2,
      color: "text-cyan-400",
    },
    {
      id: 3,
      name: "Juego de hasta $20",
      cost: 80,
      icon: Gamepad2,
      color: "text-blue-400",
    },
    {
      id: 4,
      name: "Juego de hasta $30",
      cost: 120,
      icon: Gamepad2,
      color: "text-fuchsia-400",
    },
    {
      id: 5,
      name: "Juego de hasta $60",
      cost: 240,
      icon: Gamepad2,
      color: "text-amber-400",
    },
    {
      id: 6,
      name: "Día Libre de Juego",
      cost: 20,
      icon: Ticket,
      color: "text-emerald-400",
    },
  ]);

  const [habitData, setHabitData] = useState([
    {
      id: 1,
      category: "Ejecución Militar",
      name: "Respeto de Reglas 100%",
      icon: Crosshair,
      logs: { 1: {} },
    },
    {
      id: 2,
      category: "Sesiones de Data",
      name: "Sesión de Data 1",
      icon: Database,
      logs: { 1: {} },
    },
    {
      id: 3,
      category: "Sesiones de Data",
      name: "Sesión de Data 2",
      icon: Database,
      logs: { 1: {} },
    },
    {
      id: 4,
      category: "Sesiones de Data",
      name: "Sesión de Data 3",
      icon: Database,
      logs: { 1: {} },
    },
    {
      id: 5,
      category: "Data Journal",
      name: "Backtesting Data",
      icon: BookOpen,
      logs: { 1: {} },
    },
    {
      id: 6,
      category: "Data Journal",
      name: "Live Data",
      icon: BookOpen,
      logs: { 1: {} },
    },
    {
      id: 7,
      category: "Métricas Dome",
      name: "Registro de Métricas",
      icon: Activity,
      logs: { 1: {} },
    },
  ]);

  // Estados para formularios de creación
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [newHabit, setNewHabit] = useState({ category: "", name: "" });
  const [isAddingShopItem, setIsAddingShopItem] = useState(false);
  const [newShopItem, setNewShopItem] = useState({ name: "", cost: "" });
  const [editingItemCost, setEditingItemCost] = useState(null);

  // --- EFECTOS DE FIREBASE ---
  useEffect(() => {
    if (!auth) {
      setIsLoaded(true);
      return;
    }

    const initAuth = async () => {
      try {
        // Solo intentamos login anónimo si no hay un usuario activo
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.error("Auth error:", e);
        setIsLoaded(true);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        // Si cierra sesión, reiniciamos el estado para no ver datos del anterior
        setHp(100);
        setXp(0);
        setCoins(0);
        setStreak(0);
        setCurrentWeek(1);
        setIsLoaded(true);
        signInAnonymously(auth); // Le damos otra cuenta anónima vacía
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;

    const docRef = doc(
      db,
      "artifacts",
      appId,
      "users",
      user.uid,
      "gameData",
      "mainSave"
    );
    const unsub = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.hp !== undefined) setHp(data.hp);
          if (data.xp !== undefined) setXp(data.xp);
          if (data.coins !== undefined) setCoins(data.coins);
          if (data.streak !== undefined) setStreak(data.streak);
          if (data.profile) setProfile(data.profile);
          if (data.shopItems) setShopItems(data.shopItems);
          if (data.currentWeek) setCurrentWeek(data.currentWeek);

          if (data.evaluatedWeeks) {
            setEvaluatedWeeks(data.evaluatedWeeks);
          } else if (data.evaluatedDays) {
            setEvaluatedWeeks({ 1: data.evaluatedDays });
          }

          if (data.habitData) {
            const migratedHabits = data.habitData.map((h) => {
              if (
                h.logs &&
                Object.values(h.logs).some((v) => typeof v === "string")
              ) {
                return { ...h, logs: { 1: h.logs } };
              }
              if (!h.logs) return { ...h, logs: { 1: {} } };
              return h;
            });
            setHabitData(migratedHabits);
          }
        }
        setIsLoaded(true);
      },
      (error) => {
        console.error("Snapshot error", error);
        setIsLoaded(true);
      }
    );

    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user || !db || !isLoaded) return;
    const saveData = async () => {
      try {
        const docRef = doc(
          db,
          "artifacts",
          appId,
          "users",
          user.uid,
          "gameData",
          "mainSave"
        );
        await setDoc(
          docRef,
          {
            hp,
            xp,
            coins,
            streak,
            evaluatedWeeks,
            currentWeek,
            profile,
            shopItems,
            habitData,
          },
          { merge: true }
        );
      } catch (error) {
        console.error("Error saving data", error);
      }
    };
    const timeout = setTimeout(saveData, 500);
    return () => clearTimeout(timeout);
  }, [
    hp,
    xp,
    coins,
    streak,
    evaluatedWeeks,
    currentWeek,
    profile,
    shopItems,
    habitData,
    isLoaded,
  ]);

  // --- FUNCIONES DE AUTENTICACIÓN (LOGIN/REGISTER) ---
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      showMessage(
        "REGISTRO EXITOSO",
        "Tu cuenta ha sido creada y tus datos se guardarán aquí.",
        "success"
      );
      setAuthEmail("");
      setAuthPassword("");
    } catch (error) {
      showMessage("ERROR DE REGISTRO", error.message, "error");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, authEmail, authPassword);
      showMessage(
        "INICIO DE SESIÓN EXITOSO",
        "Bienvenido de vuelta, Jugador.",
        "success"
      );
      setAuthEmail("");
      setAuthPassword("");
    } catch (error) {
      showMessage(
        "ERROR DE LOGIN",
        "Credenciales incorrectas o usuario no encontrado.",
        "error"
      );
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      showMessage(
        "SESIÓN CERRADA",
        "Has salido del sistema de manera segura.",
        "info"
      );
      setIsEditingProfile(false);
    } catch (error) {
      console.error(error);
    }
  };

  // --- LÓGICA DEL JUEGO ---
  const showMessage = (title, text, type = "info") => {
    setSystemMsg({ title, text, type });
    setTimeout(() => setSystemMsg(null), 5000);
  };

  const getEvaluatedDaysForWeek = (week) =>
    evaluatedWeeks[week] || Array(7).fill(false);

  const toggleStatus = (habitId, dayIndex) => {
    const currentWeekEvaluated = getEvaluatedDaysForWeek(currentWeek);
    if (currentWeekEvaluated[dayIndex]) {
      showMessage(
        "ACCESO DENEGADO",
        "Este registro ya fue sellado por el Sistema en esta semana.",
        "error"
      );
      return;
    }

    setHabitData((prev) =>
      prev.map((habit) => {
        if (habit.id === habitId) {
          const weekLogs = habit.logs[currentWeek] || {};
          const current = weekLogs[dayIndex];
          let next;

          if (!current || current === "none") next = "check";
          else if (current === "check") next = "freeze";
          else if (current === "freeze") next = "fail";
          else next = "none";

          return {
            ...habit,
            logs: {
              ...habit.logs,
              [currentWeek]: { ...weekLogs, [dayIndex]: next },
            },
          };
        }
        return habit;
      })
    );
  };

  const handleEvaluateDay = () => {
    const currentWeekEvaluated = getEvaluatedDaysForWeek(currentWeek);
    if (currentWeekEvaluated[activeDay]) return;

    let checks = 0,
      freezes = 0,
      fails = 0,
      empty = 0;
    const totalHabits = habitData.length;

    if (totalHabits === 0) {
      showMessage(
        "SISTEMA VACÍO",
        "Añade misiones antes de poder evaluar un día.",
        "error"
      );
      return;
    }

    habitData.forEach((habit) => {
      const weekLogs = habit.logs[currentWeek] || {};
      const status = weekLogs[activeDay];
      if (status === "check") checks++;
      else if (status === "freeze") freezes++;
      else if (status === "fail") fails++;
      else empty++;
    });

    if (empty > 0) {
      showMessage(
        "EVALUACIÓN INCOMPLETA",
        `Te faltan ${empty} tareas por declarar hoy. Llena todo para proceder.`,
        "error"
      );
      return;
    }

    // ECONOMÍA BALANCEADA
    const xpGained = checks * 10;
    const hpLost = fails * 5;
    const coinsEarned =
      checks * 0.5 + (checks === totalHabits && fails === 0 ? 2.0 : 0);

    let newHp = hp - hpLost;
    let died = false;
    let leveledUp = false;
    let newXp = xp + xpGained;

    const oldLevel = getLevelData(xp).level;
    const newLevel = getLevelData(newXp).level;

    if (newLevel > oldLevel) {
      leveledUp = true;
      newHp = 100;
    }

    if (newHp <= 0 && !leveledUp) {
      newHp = 100;
      died = true;
      setStreak(0);
      setCoins((c) => Math.max(0, c - 10));
    } else {
      if (fails === 0 && checks > 0) setStreak((s) => s + 1);
      else if (fails > 0) setStreak(0);
    }

    setHp(newHp);
    setXp(newXp);
    setCoins((c) => c + coinsEarned + (leveledUp ? 5 : 0));

    const newEvaluatedWeeks = { ...evaluatedWeeks };
    newEvaluatedWeeks[currentWeek] = [...currentWeekEvaluated];
    newEvaluatedWeeks[currentWeek][activeDay] = true;
    setEvaluatedWeeks(newEvaluatedWeeks);

    if (died) {
      showMessage(
        "SISTEMA: JUGADOR CAÍDO",
        "HP llegó a 0. Racha perdida y penalización de oro aplicada. Resurrección completada.",
        "error"
      );
    } else if (leveledUp) {
      showMessage(
        "¡LEVEL UP!",
        `¡Has alcanzado el Nivel ${newLevel}!\nRecompensas: HP Restaurado al 100% y +$5.00 de Oro.\nExperiencia ganada hoy: +${xpGained} XP.`,
        "success"
      );
    } else {
      let msg = `Experiencia: +${xpGained} XP\nDaño recibido: ${
        hpLost > 0 ? `-${hpLost} HP` : "Ninguno"
      }`;
      if (coinsEarned > 0)
        msg += `\nRecompensa de Oro: +$${coinsEarned.toFixed(2)}`;

      showMessage("DÍA COMPLETADO", msg, coinsEarned > 0 ? "success" : "info");
    }
  };

  const buyItem = (item) => {
    if (coins >= item.cost) {
      if (item.isPotion) {
        if (hp >= 100) {
          showMessage("ACCIÓN DENEGADA", "Tu HP ya está al máximo.", "error");
          return;
        }
        setHp((h) => Math.min(100, h + 50));
      }
      setCoins((c) => c - item.cost);
      showMessage(
        "TRANSACCIÓN EXITOSA",
        `Has adquirido: ${item.name}.`,
        "success"
      );
    } else {
      showMessage(
        "FONDOS INSUFICIENTES",
        `Requiere $${(item.cost - coins).toFixed(
          2
        )} más de oro para esta compra.`,
        "error"
      );
    }
  };

  const addCustomHabit = () => {
    if (!newHabit.name || !newHabit.category) return;
    setHabitData([
      ...habitData,
      {
        id: Date.now(),
        category: newHabit.category,
        name: newHabit.name,
        icon: Activity,
        logs: { 1: {} },
      },
    ]);
    setNewHabit({ category: "", name: "" });
    setIsAddingHabit(false);
  };

  const deleteHabit = (id) => {
    if (window.confirm("¿Seguro que deseas eliminar esta misión?")) {
      setHabitData((prev) => prev.filter((h) => h.id !== id));
    }
  };

  const deleteCategory = (categoryName) => {
    if (
      window.confirm(
        `SISTEMA: ¿Estás seguro de eliminar la categoría entera "${categoryName}" y todos sus hábitos? Esto no se puede deshacer.`
      )
    ) {
      setHabitData((prev) => prev.filter((h) => h.category !== categoryName));
    }
  };

  const addCustomShopItem = () => {
    if (!newShopItem.name || !newShopItem.cost) return;
    setShopItems([
      ...shopItems,
      {
        id: Date.now(),
        name: newShopItem.name,
        cost: parseFloat(newShopItem.cost),
        icon: Gamepad2,
        color: "text-emerald-400",
      },
    ]);
    setNewShopItem({ name: "", cost: "" });
    setIsAddingShopItem(false);
  };

  const deleteShopItem = (id) => {
    if (window.confirm("¿Eliminar este objeto de la tienda?")) {
      setShopItems((prev) => prev.filter((i) => i.id !== id && !i.isPotion));
    }
  };

  const saveItemCost = (id) => {
    if (
      !editingItemCost ||
      isNaN(editingItemCost.cost) ||
      editingItemCost.cost === ""
    )
      return;
    setShopItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, cost: parseFloat(editingItemCost.cost) }
          : item
      )
    );
    setEditingItemCost(null);
  };

  const saveProfile = (e) => {
    e.preventDefault();
    setIsEditingProfile(false);
  };

  if (!isLoaded)
    return (
      <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center text-cyan-400 font-bold tracking-widest">
        INICIANDO SISTEMA...
      </div>
    );

  const currentWeekEvaluated = getEvaluatedDaysForWeek(currentWeek);
  const isAnonymous = user?.isAnonymous;

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-slate-200 font-sans pb-24 selection:bg-cyan-500/30 relative">
      {/* --- MODAL DE PERFIL Y AUTENTICACIÓN --- */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#121929] border border-cyan-900/50 p-6 rounded-2xl max-w-sm w-full shadow-[0_0_30px_rgba(6,182,212,0.1)] my-8">
            {/* Sección de Datos de Perfil Visual */}
            <form
              onSubmit={saveProfile}
              className="mb-8 pb-8 border-b border-slate-800"
            >
              <h3 className="text-cyan-400 font-bold tracking-widest mb-4 flex items-center gap-2">
                <UserCircle /> CONFIGURAR JUGADOR
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">
                    Nombre del Jugador
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    className="w-full bg-[#0a0f1a] border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">
                    URL de Avatar (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={profile.avatarUrl}
                    onChange={(e) =>
                      setProfile({ ...profile, avatarUrl: e.target.value })
                    }
                    className="w-full bg-[#0a0f1a] border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="flex-1 py-2 rounded-lg border border-slate-700 text-slate-400 hover:bg-slate-800 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors"
                  >
                    Guardar
                  </button>
                </div>
              </div>
            </form>

            {/* Sección de Registro / Inicio de Sesión */}
            <div>
              <h3 className="text-amber-400 font-bold tracking-widest mb-4 flex items-center gap-2">
                <Lock className="w-5 h-5" /> CUENTA DEL SISTEMA
              </h3>

              {isAnonymous ? (
                <div className="space-y-4">
                  <p className="text-xs text-rose-400 mb-2">
                    ⚠️ ESTADO: INVITADO. Crea una cuenta o inicia sesión para no
                    perder tu progreso si cambias de dispositivo.
                  </p>

                  <input
                    type="email"
                    placeholder="Correo electrónico"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-[#0a0f1a] border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-amber-500"
                  />
                  <input
                    type="password"
                    placeholder="Contraseña (mínimo 6 letras)"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-[#0a0f1a] border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-amber-500"
                  />

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleRegister}
                      className="flex-1 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-colors text-sm font-bold"
                    >
                      Registrarse
                    </button>
                    <button
                      onClick={handleLogin}
                      className="flex-1 py-2 rounded-lg bg-amber-600/20 border border-amber-500/50 text-amber-400 hover:bg-amber-600 hover:text-white transition-colors text-sm font-bold"
                    >
                      Iniciar Sesión
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-950/30 border border-emerald-900 p-4 rounded-xl text-center">
                  <p className="text-emerald-400 font-bold mb-1 text-sm">
                    ✓ CONECTADO
                  </p>
                  <p className="text-slate-400 text-xs mb-4">{user.email}</p>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-rose-900/50 text-rose-400 hover:bg-rose-950/50 transition-colors text-sm font-bold"
                  >
                    <LogOut className="w-4 h-4" /> Cerrar Sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- HUD SUPERIOR --- */}
      <header className="bg-[#121929]/90 backdrop-blur-md border-b border-cyan-900/50 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Título y Avatar */}
            <div
              className="flex items-center gap-3 w-full md:w-auto cursor-pointer group hover:bg-white/5 p-2 -ml-2 rounded-xl transition-colors"
              onClick={() => setIsEditingProfile(true)}
            >
              <div className="w-12 h-12 bg-[#0a0f1a] border border-cyan-500/50 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)] overflow-hidden shrink-0 relative group-hover:border-cyan-400">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Flame className="w-7 h-7 text-cyan-400" />
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Edit2 className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-lg tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 truncate max-w-[200px]">
                  {profile.name}
                </h1>
                <p className="text-xs text-cyan-600 tracking-widest uppercase font-bold flex items-center gap-2">
                  Nivel {levelData.level}{" "}
                  <span className="text-[10px] text-slate-500 font-normal">
                    ({levelData.currentXpInLevel}/{levelData.xpNeededForNext}{" "}
                    XP)
                  </span>
                </p>
              </div>
            </div>

            {/* Barras de Estado */}
            <div className="flex-1 flex w-full gap-4 md:gap-6">
              {/* HP Bar */}
              <div className="flex-1">
                <div className="flex justify-between text-[10px] sm:text-xs font-bold tracking-wider text-rose-500 mb-1.5 uppercase">
                  <span>HP</span>
                  <span>{hp}/100</span>
                </div>
                <div className="h-2 bg-rose-950/50 rounded-full overflow-hidden border border-rose-900/50 relative">
                  <div
                    className={`h-full transition-all duration-500 shadow-[0_0_10px_rgba(225,29,72,0.5)] ${
                      hp <= 20
                        ? "bg-rose-500 animate-pulse"
                        : "bg-gradient-to-r from-rose-600 to-rose-400"
                    }`}
                    style={{ width: `${hp}%` }}
                  />
                </div>
              </div>

              {/* XP Bar */}
              <div className="flex-1">
                <div className="flex justify-between text-[10px] sm:text-xs font-bold tracking-wider text-cyan-500 mb-1.5 uppercase">
                  <span>EXP</span>
                  <span>{Math.round(xpProgress)}%</span>
                </div>
                <div className="h-2 bg-cyan-950/50 rounded-full overflow-hidden border border-cyan-900/50">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Contadores */}
            <div className="flex gap-3 w-full md:w-auto justify-end">
              <div className="flex items-center gap-2 px-3 py-2 bg-amber-950/30 border border-amber-700/50 rounded-xl shadow-[inset_0_0_10px_rgba(245,158,11,0.1)]">
                <Coins className="w-5 h-5 text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]" />
                <span className="font-bold text-amber-400 text-base tracking-wide">
                  ${coins.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 bg-orange-950/30 border border-orange-700/50 rounded-xl shadow-[inset_0_0_10px_rgba(249,115,22,0.1)]">
                <Flame
                  className={`w-5 h-5 ${
                    streak > 0
                      ? "text-orange-500 drop-shadow-[0_0_5px_rgba(249,115,22,0.8)]"
                      : "text-slate-600"
                  }`}
                />
                <span
                  className={`font-bold text-base tracking-wide ${
                    streak > 0 ? "text-orange-500" : "text-slate-600"
                  }`}
                >
                  {streak}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* --- NAVEGACIÓN PRINCIPAL --- */}
      <div className="max-w-4xl mx-auto px-4 mt-8">
        <div className="flex bg-[#121929] p-1.5 rounded-xl border border-cyan-900/30 shadow-lg mb-4">
          <button
            onClick={() => setActiveTab("board")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-sm tracking-wider uppercase transition-all ${
              activeTab === "board"
                ? "bg-cyan-950/50 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Misiones
          </button>
          <button
            onClick={() => setActiveTab("shop")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-sm tracking-wider uppercase transition-all ${
              activeTab === "shop"
                ? "bg-amber-950/30 text-amber-400 border border-amber-500/30 shadow-[0_0_10px_rgba(251,191,36,0.1)]"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <Store className="w-4 h-4" /> Tienda
          </button>
        </div>

        {/* SELECTOR DE SEMANA INFINITO */}
        <div className="flex items-center justify-between bg-[#121929] border border-cyan-900/50 rounded-xl p-2 shadow-lg">
          <button
            onClick={() => setCurrentWeek((w) => Math.max(1, w - 1))}
            className="p-2 sm:px-4 text-cyan-500 hover:bg-cyan-950/50 hover:text-cyan-300 rounded-lg transition-colors flex items-center"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-cyan-400 font-bold tracking-[0.2em] uppercase text-xs sm:text-sm drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]">
            Semana {currentWeek}
          </div>
          <button
            onClick={() => setCurrentWeek((w) => w + 1)}
            className="p-2 sm:px-4 text-cyan-500 hover:bg-cyan-950/50 hover:text-cyan-300 rounded-lg transition-colors flex items-center"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* ================= TABLERO ================= */}
        {activeTab === "board" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-[#121929] rounded-2xl border border-cyan-900/40 overflow-hidden relative shadow-lg pt-4 pb-6 px-4 md:px-6 mb-8">
              {/* CABECERA ALINEADA (SELECTOR DE DÍA + COLUMNAS) */}
              <div className="grid grid-cols-[140px_repeat(7,1fr)] sm:grid-cols-[220px_repeat(7,1fr)] gap-1 md:gap-2 mb-6">
                <div className="flex flex-col justify-end pb-2 px-2"></div>
                {days.map((day, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDay(idx)}
                    className={`relative flex flex-col items-center justify-center p-2 sm:p-3 rounded-xl transition-all duration-300 ${
                      activeDay === idx
                        ? "bg-cyan-950/60 text-cyan-300 border border-cyan-400/80 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                        : "bg-[#0a0f1a] text-slate-500 border border-slate-800 hover:border-cyan-900 hover:text-slate-300"
                    }`}
                  >
                    <span className="font-bold text-sm sm:text-base">
                      {day}
                    </span>
                    {currentWeekEvaluated[idx] && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-emerald-500 border-2 border-[#121929] rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                    )}
                  </button>
                ))}
              </div>

              <div className="space-y-8">
                {Array.from(new Set(habitData.map((h) => h.category))).map(
                  (cat) => (
                    <div
                      key={cat}
                      className="space-y-3 relative group/category"
                    >
                      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] px-2 flex items-center gap-3">
                        {cat}
                        <button
                          onClick={() => deleteCategory(cat)}
                          className="opacity-0 group-hover/category:opacity-100 text-rose-500/50 hover:text-rose-400 transition-opacity p-1 ml-auto"
                          title="Eliminar categoría completa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="flex-1 h-px bg-slate-800" />
                      </h3>

                      <div className="space-y-2">
                        {habitData
                          .filter((h) => h.category === cat)
                          .map((habit) => {
                            const weekLogs = habit.logs[currentWeek] || {};
                            return (
                              <div
                                key={habit.id}
                                className="grid grid-cols-[140px_repeat(7,1fr)] sm:grid-cols-[220px_repeat(7,1fr)] gap-1 md:gap-2 items-center bg-[#0a0f1a]/50 p-2 rounded-xl border border-slate-800/50 hover:bg-[#0a0f1a] hover:border-cyan-900/50 transition-colors group"
                              >
                                <div className="flex items-center gap-1.5 sm:gap-2 pl-1 overflow-hidden">
                                  <button
                                    onClick={() => deleteHabit(habit.id)}
                                    className="opacity-0 group-hover:opacity-100 text-rose-500/50 hover:text-rose-400 transition-opacity shrink-0 p-1"
                                    title="Eliminar misión"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                  <habit.icon className="w-4 h-4 text-cyan-800 group-hover:text-cyan-500 transition-colors shrink-0" />
                                  <span className="text-xs sm:text-[13px] font-medium text-slate-300 truncate tracking-wide">
                                    {habit.name}
                                  </span>
                                </div>

                                {days.map((_, i) => {
                                  const status = weekLogs[i];
                                  const isActiveDay = activeDay === i;

                                  return (
                                    <button
                                      key={i}
                                      onClick={() => toggleStatus(habit.id, i)}
                                      disabled={currentWeekEvaluated[i]}
                                      className={`w-full aspect-square max-h-[40px] flex items-center justify-center rounded-lg transition-all ${
                                        isActiveDay
                                          ? "bg-cyan-950/40 border border-cyan-400/50 shadow-[inset_0_0_15px_rgba(6,182,212,0.2),0_0_10px_rgba(6,182,212,0.3)]"
                                          : "border border-transparent hover:bg-slate-800/40"
                                      } ${
                                        currentWeekEvaluated[i]
                                          ? "opacity-40 cursor-not-allowed"
                                          : "active:scale-90"
                                      }`}
                                    >
                                      {status === "check" && (
                                        <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 fill-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] animate-in zoom-in duration-200" />
                                      )}
                                      {status === "freeze" && (
                                        <Snowflake className="w-4 h-4 sm:w-5 sm:h-5 text-fuchsia-400 fill-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.8)] animate-in zoom-in duration-200" />
                                      )}
                                      {status === "fail" && (
                                        <XIcon className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)] animate-in zoom-in duration-200 stroke-[3]" />
                                      )}
                                      {(!status || status === "none") &&
                                        isActiveDay && (
                                          <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-cyan-400/50 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]" />
                                        )}
                                    </button>
                                  );
                                })}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )
                )}

                {/* Botón Añadir Misión */}
                {isAddingHabit ? (
                  <div className="bg-[#0a0f1a] border border-cyan-800 p-4 rounded-xl animate-in fade-in duration-200">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        placeholder="Categoría (Ej: Salud)"
                        value={newHabit.category}
                        onChange={(e) =>
                          setNewHabit({ ...newHabit, category: e.target.value })
                        }
                        className="flex-1 bg-[#121929] border border-slate-700 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                      />
                      <input
                        placeholder="Nombre Misión"
                        value={newHabit.name}
                        onChange={(e) =>
                          setNewHabit({ ...newHabit, name: e.target.value })
                        }
                        className="flex-1 bg-[#121929] border border-slate-700 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => setIsAddingHabit(false)}
                          className="px-3 py-2 bg-slate-800 text-slate-300 rounded-lg text-sm font-bold"
                        >
                          X
                        </button>
                        <button
                          onClick={addCustomHabit}
                          className="px-4 py-2 bg-cyan-600 text-white rounded-lg text-sm font-bold"
                        >
                          Añadir
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingHabit(true)}
                    className="w-full py-3 border border-dashed border-slate-700 rounded-xl text-slate-500 font-bold text-sm tracking-widest uppercase hover:border-cyan-700 hover:text-cyan-500 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Nueva Misión
                  </button>
                )}
              </div>
            </div>

            {/* Botón de Evaluación */}
            <div className="mt-10">
              <button
                onClick={handleEvaluateDay}
                disabled={currentWeekEvaluated[activeDay]}
                className={`w-full py-4 sm:py-5 rounded-xl font-bold text-sm sm:text-base tracking-[0.2em] uppercase transition-all flex items-center justify-center gap-3 relative overflow-hidden group ${
                  currentWeekEvaluated[activeDay]
                    ? "bg-[#121929] text-slate-600 border border-slate-800 cursor-not-allowed"
                    : "bg-transparent text-cyan-400 border-2 border-cyan-500 hover:bg-cyan-950/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] active:scale-[0.98]"
                }`}
              >
                {!currentWeekEvaluated[activeDay] && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
                )}
                {currentWeekEvaluated[activeDay]
                  ? "DÍA SELLADO EN LA BASE DE DATOS"
                  : `Someter Evaluación (${days[activeDay]})`}
              </button>
              {!currentWeekEvaluated[activeDay] && (
                <p className="text-center text-slate-500 text-[10px] sm:text-[11px] mt-4 tracking-wider px-4">
                  ⚠️ REGLA DEL SISTEMA: Bono perfecto de $2.00 requiere que
                  TODAS las tareas se marquen con Fuego 🔥.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ================= TIENDA ================= */}
        {activeTab === "shop" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-[#121929] border border-amber-900/50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden mb-8 shadow-lg">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[100px] rounded-full pointer-events-none" />

              <div className="relative z-10">
                <h2 className="text-xl md:text-2xl font-bold tracking-widest uppercase text-amber-500 mb-2">
                  Mercado Oculto
                </h2>
                <p className="text-slate-400 text-sm md:text-base">
                  Intercambia tu esfuerzo por recompensas reales o sobrevive
                  comprando pociones de vida.
                </p>
              </div>
              <div className="relative z-10 flex items-center justify-center gap-3 bg-[#0a0f1a] border border-amber-900/50 px-6 py-4 rounded-2xl shadow-[inset_0_0_15px_rgba(0,0,0,0.5)]">
                <Coins className="w-8 h-8 text-amber-400 fill-amber-400/20 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                <span className="text-3xl font-black text-amber-400 tracking-wider">
                  ${coins.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {shopItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#121929] border border-slate-800 p-4 sm:p-5 rounded-xl flex items-center justify-between hover:border-amber-900/50 transition-all group shadow-sm hover:shadow-lg relative"
                >
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() =>
                        setEditingItemCost({ id: item.id, cost: item.cost })
                      }
                      className="text-cyan-500/50 hover:text-cyan-400 transition-colors p-1"
                      title="Editar precio"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {!item.isPotion && (
                      <button
                        onClick={() => deleteShopItem(item.id)}
                        className="text-rose-500/50 hover:text-rose-400 transition-opacity p-1"
                        title="Eliminar recompensa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                    <div
                      className={`p-2 sm:p-3 rounded-lg bg-[#0a0f1a] border border-slate-800 group-hover:border-current transition-colors shrink-0 ${item.color}`}
                    >
                      <item.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0 pr-8">
                      <h4 className="font-bold text-slate-200 text-sm truncate">
                        {item.name}
                      </h4>
                      {editingItemCost?.id === item.id ? (
                        <div className="flex items-center gap-2 mt-1">
                          <Coins className="w-3 h-3 text-amber-500" />
                          <input
                            type="number"
                            step="0.5"
                            value={editingItemCost.cost}
                            onChange={(e) =>
                              setEditingItemCost({
                                ...editingItemCost,
                                cost: e.target.value,
                              })
                            }
                            className="w-16 bg-[#0a0f1a] border border-amber-500/50 rounded px-1 text-xs text-amber-500 outline-none focus:border-amber-400 py-0.5"
                            autoFocus
                          />
                          <button
                            onClick={() => saveItemCost(item.id)}
                            className="text-emerald-400 hover:text-emerald-300 p-0.5 bg-emerald-950/50 rounded"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingItemCost(null)}
                            className="text-slate-500 hover:text-slate-400 p-0.5 bg-slate-800/50 rounded"
                          >
                            <XIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-amber-500 mt-1 flex items-center gap-1">
                          <Coins className="w-3 h-3" /> {item.cost.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => buyItem(item)}
                    className="px-3 sm:px-4 py-2 bg-[#0a0f1a] hover:bg-amber-950/30 text-amber-500 border border-slate-800 hover:border-amber-700/50 text-[10px] sm:text-xs font-bold tracking-wider uppercase rounded-lg transition-all active:scale-95 shrink-0 ml-2"
                  >
                    Comprar
                  </button>
                </div>
              ))}
            </div>

            {/* Añadir Recompensa */}
            {isAddingShopItem ? (
              <div className="bg-[#0a0f1a] border border-amber-800 p-4 rounded-xl animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    placeholder="Nombre Recompensa"
                    value={newShopItem.name}
                    onChange={(e) =>
                      setNewShopItem({ ...newShopItem, name: e.target.value })
                    }
                    className="flex-1 bg-[#121929] border border-slate-700 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-amber-500"
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Precio ($)"
                    value={newShopItem.cost}
                    onChange={(e) =>
                      setNewShopItem({ ...newShopItem, cost: e.target.value })
                    }
                    className="w-full sm:w-32 bg-[#121929] border border-slate-700 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-amber-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsAddingShopItem(false)}
                      className="px-3 py-2 bg-slate-800 text-slate-300 rounded-lg text-sm font-bold"
                    >
                      X
                    </button>
                    <button
                      onClick={addCustomShopItem}
                      className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-bold"
                    >
                      Crear
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAddingShopItem(true)}
                className="w-full py-4 border border-dashed border-slate-700 rounded-xl text-slate-500 font-bold text-sm tracking-widest uppercase hover:border-amber-700 hover:text-amber-500 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Crear Slot de Recompensa
              </button>
            )}
          </div>
        )}
      </main>

      {/* --- ALERTAS DEL SISTEMA --- */}
      {systemMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 pointer-events-none">
          <div
            className={`p-4 rounded-xl border flex items-start gap-4 shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-300 backdrop-blur-md ${
              systemMsg.type === "error"
                ? "bg-rose-950/95 border-rose-500/50 text-rose-200 shadow-[0_10px_30px_rgba(225,29,72,0.3)]"
                : systemMsg.type === "success"
                ? "bg-cyan-950/95 border-cyan-500/50 text-cyan-200 shadow-[0_10px_30px_rgba(6,182,212,0.3)]"
                : "bg-slate-900/95 border-slate-700 text-slate-200"
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {systemMsg.type === "error" && (
                <AlertCircle className="w-6 h-6 text-rose-500" />
              )}
              {systemMsg.type === "success" && (
                <CheckCircle2 className="w-6 h-6 text-cyan-400" />
              )}
              {systemMsg.type === "info" && (
                <Flame className="w-6 h-6 text-orange-400" />
              )}
            </div>
            <div>
              <h4
                className={`text-[11px] sm:text-xs font-bold tracking-widest uppercase mb-1.5 ${
                  systemMsg.type === "error"
                    ? "text-rose-400"
                    : systemMsg.type === "success"
                    ? "text-cyan-400"
                    : "text-orange-400"
                }`}
              >
                {systemMsg.title}
              </h4>
              <p className="text-xs sm:text-sm font-medium opacity-90 whitespace-pre-line leading-relaxed">
                {systemMsg.text}
              </p>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
};

export default App;
