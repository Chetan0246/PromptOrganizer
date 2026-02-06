import "./globals.css";

export const metadata = {
  title: "Prompt Organizer",
  description: "Save, tag, search, and copy your favorite AI prompts."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <div className="mx-auto w-full max-w-5xl px-6 py-12">
          {children}
        </div>
      </body>
    </html>
  );
}
