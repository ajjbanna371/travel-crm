export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[linear-gradient(135deg,_#F8FAFC_0%,_#F1F5F9_46%,_#ECFDF5_100%)] p-4 sm:p-6 dark:bg-none">
      {children}
    </main>
  );
}
