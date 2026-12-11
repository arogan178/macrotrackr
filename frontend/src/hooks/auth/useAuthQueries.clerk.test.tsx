import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useChangePassword } from "./useAuthQueries.clerk";

const updatePassword = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("@clerk/react", () => ({
  useUser: () => ({ user: { updatePassword } }),
}));

it("asks Clerk to revoke other sessions when changing the password", async () => {
  const queryClient = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useChangePassword(), { wrapper });
  const passwords = { currentPassword: "OldPass1", newPassword: "NewPass1" };

  await act(() => result.current.mutateAsync(passwords));

  expect(updatePassword).toHaveBeenCalledExactlyOnceWith({
    ...passwords,
    signOutOfOtherSessions: true,
  });
});
