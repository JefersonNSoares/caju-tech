import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile, CreateProfileDTO, AuthSession } from '../types/user';
import { STORAGE_KEYS, DEFAULT_USER_CONFIG } from '../constants/storage';
import { auth, db, isFirebaseConfigured } from './firebase';

export interface EmailAuthCredentials {
  email: string;
  password: string;
  role?: UserProfile['role'];
  displayName?: string;
  preferredCity?: string;
}

export const authStorageService = {
  /**
   * Obtém o perfil de usuário salvo no dispositivo (AsyncStorage imediato <50ms).
   * Se o Firebase estiver ativo, sincroniza em segundo plano se houver conexão.
   */
  async getProfile(): Promise<UserProfile | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (!raw) return null;

      const profile = JSON.parse(raw) as UserProfile;
      if (!profile || !profile.role || !profile.displayName) {
        return null;
      }

      // Sincronização em segundo plano no Firestore se autenticado
      if (isFirebaseConfigured && auth.currentUser) {
        this.syncRemoteProfile(auth.currentUser.uid).catch((e) => {
          // Falhas de rede em segundo plano não interrompem a experiência local
          console.log('[Auth] Modo offline ativo, usando perfil local em cache');
        });
      }

      return profile;
    } catch {
      return null;
    }
  },

  /**
   * Tenta buscar os dados mais recentes do Firestore para o usuário
   */
  async syncRemoteProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userRef = doc(db, 'users', uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        const mergedProfile: UserProfile = {
          id: uid,
          role: data.role,
          displayName: data.displayName,
          preferredCity: data.preferredCity || DEFAULT_USER_CONFIG.PREFERRED_CITY,
          email: data.email,
          isAnonymous: data.isAnonymous ?? false,
          createdAt: data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt || new Date().toISOString(),
        };
        await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(mergedProfile));
        return mergedProfile;
      }
    } catch (err) {
      // Sinal ausente ou em campo
    }
    return null;
  },

  /**
   * Salva o perfil do usuário:
   * 1. Autentica anonimamente no Firebase (ou usa sessão ativa)
   * 2. Grava o documento em `users/{uid}` no Firestore
   * 3. Grava imediatamente no AsyncStorage (Offline-First)
   */
  async saveProfile(dto: CreateProfileDTO): Promise<UserProfile> {
    const trimmedName = dto.displayName ? dto.displayName.trim().slice(0, 40) : '';
    const resolvedName = trimmedName || DEFAULT_USER_CONFIG.ROLE_NAMES[dto.role];
    const resolvedCity = dto.preferredCity?.trim() || DEFAULT_USER_CONFIG.PREFERRED_CITY;
    const now = new Date().toISOString();

    let userId = `usr_local_${Date.now()}`;
    let isAnonymous = true;

    // Se o Firebase estiver configurado, vincula com Firebase Auth e Firestore
    if (isFirebaseConfigured) {
      try {
        let currentAuthUser = auth.currentUser;
        if (!currentAuthUser) {
          const userCredential = await signInAnonymously(auth);
          currentAuthUser = userCredential.user;
        }

        if (currentAuthUser) {
          userId = currentAuthUser.uid;
          isAnonymous = currentAuthUser.isAnonymous;

          // Sincroniza documento no Cloud Firestore
          await setDoc(
            doc(db, 'users', userId),
            {
              role: dto.role,
              displayName: resolvedName,
              preferredCity: resolvedCity,
              isAnonymous,
              updatedAt: now,
              createdAt: now,
            },
            { merge: true }
          );
        }
      } catch (fbError) {
        console.warn('[Auth] Aviso: Operando em modo offline local (sinal ausente):', fbError);
      }
    }

    const profile: UserProfile = {
      id: userId,
      role: dto.role,
      displayName: resolvedName,
      preferredCity: resolvedCity,
      email: dto.email,
      isAnonymous,
      createdAt: now,
      updatedAt: now,
    };

    const session: AuthSession = {
      isAuthenticated: true,
      activeProfile: profile,
      lastActiveAt: now,
    };

    try {
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile)],
        [STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session)],
      ]);
    } catch (error) {
      console.warn('Aviso: Falha ao persistir dados de autenticação local no AsyncStorage', error);
    }

    return profile;
  },

  /**
   * Realiza login com E-mail e Senha no Firebase
   */
  async signInWithEmail(credentials: EmailAuthCredentials): Promise<UserProfile> {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não está configurado.');
    }

    const cred = await signInWithEmailAndPassword(auth, credentials.email, credentials.password);
    const uid = cred.user.uid;

    // Busca o perfil gravado no Firestore
    const remoteProfile = await this.syncRemoteProfile(uid);
    if (remoteProfile) {
      return remoteProfile;
    }

    // Se ainda não existir perfil no Firestore, cria um padrão
    return this.saveProfile({
      role: credentials.role || 'farmer',
      displayName: credentials.displayName || cred.user.email?.split('@')[0] || 'Usuário',
      email: credentials.email,
    });
  },

  /**
   * Cria nova conta com E-mail e Senha no Firebase
   */
  async signUpWithEmail(credentials: EmailAuthCredentials): Promise<UserProfile> {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não está configurado.');
    }

    const cred = await createUserWithEmailAndPassword(auth, credentials.email, credentials.password);
    const uid = cred.user.uid;
    const now = new Date().toISOString();
    const resolvedName = credentials.displayName || cred.user.email?.split('@')[0] || 'Usuário';

    const profile: UserProfile = {
      id: uid,
      role: credentials.role || 'farmer',
      displayName: resolvedName,
      preferredCity: credentials.preferredCity || DEFAULT_USER_CONFIG.PREFERRED_CITY,
      email: credentials.email,
      isAnonymous: false,
      createdAt: now,
      updatedAt: now,
    };

    // Grava no Firestore
    try {
      await setDoc(doc(db, 'users', uid), profile);
    } catch (e) {
      console.warn('[Auth] Aviso ao salvar usuário no Firestore:', e);
    }

    // Grava no AsyncStorage
    const session: AuthSession = {
      isAuthenticated: true,
      activeProfile: profile,
      lastActiveAt: now,
    };

    await AsyncStorage.multiSet([
      [STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile)],
      [STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session)],
    ]);

    return profile;
  },

  /**
   * Remove completamente o perfil e o estado da sessão local e do Firebase.
   */
  async clearProfile(): Promise<void> {
    try {
      if (isFirebaseConfigured && auth.currentUser) {
        await signOut(auth).catch(() => {});
      }

      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_PROFILE,
        STORAGE_KEYS.AUTH_SESSION,
      ]);
    } catch (error) {
      console.warn('Aviso: Falha ao limpar sessão no AsyncStorage', error);
    }
  },

  /**
   * Verifica se há uma sessão autenticada ativa gravada no dispositivo.
   */
  async hasActiveSession(): Promise<boolean> {
    try {
      const rawSession = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
      if (!rawSession) return false;

      const session = JSON.parse(rawSession) as AuthSession;
      return Boolean(session?.isAuthenticated && session?.activeProfile);
    } catch {
      return false;
    }
  },
};
