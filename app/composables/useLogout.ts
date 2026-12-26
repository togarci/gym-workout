import { logoutUser } from '~/services/auth';
import { useUserStore } from '~/stores/user/index';
import { useWorkoutStore } from '~/stores/workout/index';

export function useLogout() {
  const router = useRouter();
  const userStore = useUserStore();
  const workoutStore = useWorkoutStore();

  async function logout() {
    try {
      await logoutUser();
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      userStore.clearUser();
      workoutStore.clearWorkouts();
      const userNameCookie = useCookie<string | null>('userName');
      userNameCookie.value = null;
      await router.push('/auth/signIn');
    }
  }

  return {
    logout,
  };
}
