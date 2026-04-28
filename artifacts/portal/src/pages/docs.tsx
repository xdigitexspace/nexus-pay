import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Terminal, Code2, CheckCircle2, CopyIcon, CheckIcon } from "lucide-react";

const BASE = "https://pay.xdigitex.space";

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="absolute top-3 right-3 p-1.5 rounded bg-white/10 hover:bg-white/20 transition-colors text-gray-300 hover:text-white">
      {copied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
    </button>
  );
}

function CodeBlock({ curl, node }: { curl: string; node: string }) {
  return (
    <Tabs defaultValue="curl" className="w-full">
      <div className="flex items-center px-4 border-b bg-gray-50 dark:bg-gray-900 rounded-t-lg overflow-x-auto">
        <TabsList className="bg-transparent h-12 p-0 border-none shrink-0">
          <TabsTrigger value="curl" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 text-xs sm:text-sm">
            <Terminal className="w-3.5 h-3.5 mr-1.5" /> cURL
          </TabsTrigger>
          <TabsTrigger value="node" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 text-xs sm:text-sm">
            <Code2 className="w-3.5 h-3.5 mr-1.5" /> Node.js
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="curl" className="relative p-4 m-0 bg-gray-950 text-gray-50 rounded-b-lg">
        <pre className="text-xs sm:text-sm font-mono overflow-x-auto whitespace-pre-wrap break-all sm:break-normal"><code>{curl}</code></pre>
        <CopyBtn text={curl} />
      </TabsContent>
      <TabsContent value="node" className="relative p-4 m-0 bg-gray-950 text-gray-50 rounded-b-lg">
        <pre className="text-xs sm:text-sm font-mono overflow-x-auto whitespace-pre-wrap break-all sm:break-normal"><code>{node}</code></pre>
        <CopyBtn text={node} />
      </TabsContent>
    </Tabs>
  );
}

function ParamTable({ rows }: { rows: [string, string, string, boolean?][] }) {
  return (
    <div className="border rounded-lg overflow-x-auto text-xs sm:text-sm">
      <table className="w-full text-left min-w-[500px]">
        <thead className="bg-gray-50 dark:bg-gray-900 border-b">
          <tr>
            <th className="px-3 py-2.5 font-medium">Parameter</th>
            <th className="px-3 py-2.5 font-medium">Type</th>
            <th className="px-3 py-2.5 font-medium">Required</th>
            <th className="px-3 py-2.5 font-medium">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(([name, type, desc, required = true]) => (
            <tr key={name}>
              <td className="px-3 py-2.5 font-mono text-primary">{name}</td>
              <td className="px-3 py-2.5 text-muted-foreground">{type}</td>
              <td className="px-3 py-2.5">
                <Badge variant={required ? "default" : "secondary"} className="text-xs">{required ? "Yes" : "No"}</Badge>
              </td>
              <td className="px-3 py-2.5 text-muted-foreground">{desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EndpointCard({ method, path, description, children }: {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string; description: string; children?: React.ReactNode;
}) {
  const colors: Record<string, string> = {
    GET: "bg-blue-100 text-blue-700", POST: "bg-green-100 text-green-700",
    PUT: "bg-yellow-100 text-yellow-700", DELETE: "bg-red-100 text-red-700",
  };
  return (
    <Card className="border-gray-200 dark:border-gray-800">
      <CardHeader className="pb-3">
        <CardTitle className="text-xs sm:text-sm font-medium font-mono flex flex-wrap items-center gap-2">
          <span className={`px-2 py-1 rounded text-xs font-bold shrink-0 ${colors[method]}`}>{method}</span>
          <span className="text-muted-foreground break-all">{BASE}</span>
          <span className="break-all">{path}</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      {children && <CardContent className="space-y-4 pt-0">{children}</CardContent>}
    </Card>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg sm:text-xl font-semibold border-b pb-2">{title}</h3>
      {children}
    </div>
  );
}

export default function Docs() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-1 sm:px-0">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">API Reference</h2>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">
          NexusPay PHP API — base URL: <code className="bg-muted px-1.5 py-0.5 rounded text-xs sm:text-sm">{BASE}/api</code>
        </p>
      </div>

      {/* Subscription / Plans */}
      <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-base">Subscription Plans</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Sandbox (Free)</div>
            <div className="text-2xl font-bold">$0</div>
            <ul className="mt-3 space-y-1.5 text-sm">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" /> 2 test transactions</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" /> Full API access</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" /> Channel management</li>
            </ul>
          </div>
          <div className="bg-primary text-white rounded-lg p-4 border border-primary">
            <div className="text-xs text-primary-foreground/70 uppercase tracking-wider mb-1">Monthly (Live)</div>
            <div className="text-2xl font-bold">$200 <span className="text-sm font-normal opacity-70">/ month</span></div>
            <ul className="mt-3 space-y-1.5 text-sm">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Unlimited live transactions</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Multiple channels (Till + Bank)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Real-time M-Pesa callbacks</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Priority support</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Auth */}
      <Section title="Authentication">
        <p className="text-sm text-muted-foreground">Dashboard endpoints use <strong>Bearer JWT</strong>. Payment API endpoints use <strong>X-API-Key</strong> header.</p>
        <EndpointCard method="POST" path="/api/auth/register" description="Register a new merchant account">
          <ParamTable rows={[["email","string","Your email",true],["password","string","Min 8 chars",true],["businessName","string","Your business name",true]]} />
          <CodeBlock
            curl={`curl -X POST ${BASE}/api/auth/register \\\n  -H "Content-Type: application/json" \\\n  -d '{"email":"you@example.com","password":"secret123","businessName":"Acme Ltd"}'`}
            node={`const res = await fetch('${BASE}/api/auth/register', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ email: 'you@example.com', password: 'secret123', businessName: 'Acme Ltd' })\n});\nconst { token, user } = await res.json();`}
          />
        </EndpointCard>
        <EndpointCard method="POST" path="/api/auth/login" description="Login and receive a JWT token">
          <CodeBlock
            curl={`curl -X POST ${BASE}/api/auth/login \\\n  -H "Content-Type: application/json" \\\n  -d '{"email":"you@example.com","password":"secret123"}'`}
            node={`const res = await fetch('${BASE}/api/auth/login', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ email: 'you@example.com', password: 'secret123' })\n});\nconst { token } = await res.json();\n// Store token for subsequent requests`}
          />
        </EndpointCard>
      </Section>

      {/* Settlement Channels */}
      <Section title="Settlement Channels">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
          <strong>Channels</strong> are where funds settle after a successful payment — either an M-Pesa Till or a Bank Account. Each channel has a <code className="bg-amber-100 px-1 rounded">channel_id</code> you pass to the payment API to direct funds.
        </div>

        <EndpointCard method="GET" path="/api/channels" description="List all your settlement channels (JWT required)">
          <CodeBlock
            curl={`curl ${BASE}/api/channels \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN"`}
            node={`const res = await fetch('${BASE}/api/channels', {\n  headers: { Authorization: \`Bearer \${token}\` }\n});\nconst channels = await res.json();\n// Each channel has a channelId you use in payments`}
          />
        </EndpointCard>

        <EndpointCard method="POST" path="/api/channels" description="Add a Till or Bank Account channel (JWT required)">
          <ParamTable rows={[
            ["channelType","string","\"till\" or \"bank_account\"",true],
            ["channelName","string","Friendly label e.g. \"HQ Till\"",true],
            ["accountNumber","string","Till number or bank account number",true],
            ["accountName","string","Business or account holder name",true],
            ["bankName","string","Bank name (required for bank_account)",false],
            ["bankCode","string","Bank sort code (optional)",false],
            ["isDefault","boolean","Set as default channel",false],
          ]} />
          <CodeBlock
            curl={`# Add a Till\ncurl -X POST ${BASE}/api/channels \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d '{"channelType":"till","channelName":"Main Branch","accountNumber":"123456","accountName":"Acme Ltd"}'\n\n# Add a Bank Account\ncurl -X POST ${BASE}/api/channels \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d '{"channelType":"bank_account","channelName":"KCB Account","accountNumber":"0123456789","accountName":"Acme Ltd","bankName":"KCB Bank","bankCode":"01"}'`}
            node={`// Add a Till channel\nconst res = await fetch('${BASE}/api/channels', {\n  method: 'POST',\n  headers: { Authorization: \`Bearer \${token}\`, 'Content-Type': 'application/json' },\n  body: JSON.stringify({\n    channelType: 'till',\n    channelName: 'Main Branch',\n    accountNumber: '123456',\n    accountName: 'Acme Ltd'\n  })\n});\nconst { channelId } = await res.json();\n// Save channelId — you'll pass it in payments!`}
          />
        </EndpointCard>

        <EndpointCard method="POST" path="/api/channels/{id}/default" description="Set a channel as the default (JWT required)">
          <CodeBlock
            curl={`curl -X POST ${BASE}/api/channels/3/default \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN"`}
            node={`await fetch(\`${BASE}/api/channels/\${channelId}/default\`, {\n  method: 'POST',\n  headers: { Authorization: \`Bearer \${token}\` }\n});`}
          />
        </EndpointCard>
      </Section>

      {/* Payments */}
      <Section title="Payments (API Key)">
        <p className="text-sm text-muted-foreground">Payment endpoints require <code className="bg-muted px-1 rounded">X-API-Key: sk_your_secret_key</code>. Get your key from the <strong>API Keys</strong> section.</p>

        <EndpointCard method="POST" path="/api/payments/stkpush" description="Initiate an M-Pesa STK Push. Optionally specify a channel_id to route to a specific Till or Bank Account.">
          <ParamTable rows={[
            ["phoneNumber","string","Customer phone (format: 2547XXXXXXXX)",true],
            ["amount","number","Amount in KES (min 1)",true],
            ["accountReference","string","Max 12 chars — shows on M-Pesa prompt",true],
            ["transactionDesc","string","Max 13 chars — payment description",true],
            ["channelId","integer","Your channel ID. Omit to use default channel",false],
          ]} />
          <CodeBlock
            curl={`curl -X POST ${BASE}/api/payments/stkpush \\\n  -H "X-API-Key: sk_your_secret_key" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "phoneNumber": "254712345678",\n    "amount": 500,\n    "accountReference": "INV-001",\n    "transactionDesc": "Order Payment",\n    "channelId": 3\n  }'`}
            node={`const res = await fetch('${BASE}/api/payments/stkpush', {\n  method: 'POST',\n  headers: {\n    'X-API-Key': 'sk_your_secret_key',\n    'Content-Type': 'application/json'\n  },\n  body: JSON.stringify({\n    phoneNumber: '254712345678',\n    amount: 500,\n    accountReference: 'INV-001',\n    transactionDesc: 'Order Payment',\n    channelId: 3  // Your Till or Bank Account channel\n  })\n});\nconst { checkoutRequestId, transactionId } = await res.json();\n// Poll /api/payments/status/{checkoutRequestId} to check result`}
          />
        </EndpointCard>

        <EndpointCard method="GET" path="/api/payments/status/{checkoutRequestId}" description="Poll payment status after initiating STK Push">
          <CodeBlock
            curl={`curl "${BASE}/api/payments/status/ws_CO_..." \\\n  -H "X-API-Key: sk_your_secret_key"`}
            node={`const res = await fetch(\`${BASE}/api/payments/status/\${checkoutRequestId}\`, {\n  headers: { 'X-API-Key': 'sk_your_secret_key' }\n});\nconst { status, mpesaReceiptNumber } = await res.json();\n// status: "pending" | "completed" | "failed" | "cancelled"`}
          />
        </EndpointCard>
      </Section>

      {/* Subscription API */}
      <Section title="Subscription">
        <EndpointCard method="GET" path="/api/subscription" description="Get your current subscription status (JWT required)">
          <CodeBlock
            curl={`curl ${BASE}/api/subscription \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN"`}
            node={`const res = await fetch('${BASE}/api/subscription', {\n  headers: { Authorization: \`Bearer \${token}\` }\n});\nconst { mode, plan, expiresAt, monthlyFeeUsd } = await res.json();`}
          />
        </EndpointCard>
        <EndpointCard method="POST" path="/api/subscription/activate" description="Activate or renew your monthly subscription ($200/month — JWT required)">
          <ParamTable rows={[
            ["paymentReference","string","Your payment proof / transfer reference",true],
            ["plan","string","\"monthly\" (default)",false],
          ]} />
          <CodeBlock
            curl={`curl -X POST ${BASE}/api/subscription/activate \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d '{"paymentReference":"TXN-20250428-001","plan":"monthly"}'`}
            node={`const res = await fetch('${BASE}/api/subscription/activate', {\n  method: 'POST',\n  headers: { Authorization: \`Bearer \${token}\`, 'Content-Type': 'application/json' },\n  body: JSON.stringify({ paymentReference: 'TXN-20250428-001', plan: 'monthly' })\n});\nconst { expiresAt } = await res.json();`}
          />
        </EndpointCard>
      </Section>
    </div>
  );
}
