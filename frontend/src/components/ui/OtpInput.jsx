import Input from "./Input";

export default function OtpInput({ value, onChange, label = "6-digit code" }) {
    return (
        <Input
            label={label}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            className="code text-center text-xl font-semibold tracking-[0.35em]"
        />
    );
}
