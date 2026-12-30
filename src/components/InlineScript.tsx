'use client';

// A script that has to run before the page is first painted. React would warn about a <script>
// it renders in the browser, so there it becomes plain text: by then the script has run.
export default function InlineScript({ code }: { code: string }) {
  return <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />;
}
