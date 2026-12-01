import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../../../../components/ui/Button'
import { Field, Input } from '../../../../../components/ui/FormField'
import { parseMaYeuCau } from '../types'

export function AdminAppointmentLookupForm() {
    const navigate = useNavigate()
    const [value, setValue] = useState('')
    const [error, setError] = useState<string>()

    const submit = (e: FormEvent) => {
        e.preventDefault()
        const id = parseMaYeuCau(value)
        if (!Number.isInteger(id) || id <= 0) return setError('Nhập mã yêu cầu hợp lệ, ví dụ LH-0011.')
        navigate(`/my-space/admin/appointments/${id}`)
    }

    return (
        <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5 border border-lambo-pressed bg-lambo-tertiary p-6">
            <Field id="maYeuCau" label="Mã yêu cầu" required error={error} hint="Ví dụ LH-0011 hoặc 11.">
                <Input
                    id="maYeuCau"
                    value={value}
                    aria-invalid={Boolean(error)}
                    onChange={(e) => {
                        setValue(e.target.value)
                        setError(undefined)
                    }}
                />
            </Field>
            <Button type="submit" className="w-full justify-center sm:w-auto">
                Xem chi tiết
            </Button>
        </form>
    )
}
