---
title: "React Hook Form & Related Things"
description: "React Hook Form notes: styling inputs on error with shadcn, fixing nested field array keys, and validating with zod."
date: 2024-08-10
updated: 2026-12-06
slug: react-hook-form
tags: ["Javascript", "React-Js", "Web Dev"]
publish: true
draft: true
---

## References

- [Official Docs](https://react-hook-form.com/) [Github Repo](https://github.com/react-hook-form/react-hook-form)
- Nên dùng [zod](https://zod.dev/) để quản lý validation, nó cũng cho phép tạo schema xong generate type dựa trên schema
  này. [shadcn](https://ui.shadcn.com/docs) dùng nó trong ví dụ form
- Phiên bản (kiểm tra lại khi đọc): RHF stable hiện là v7 (npm `latest` 7.93.0), v8 còn beta. zod v4 dùng được với
  `@hookform/resolvers` (peer dep `zod ^3.25 || ^4`). Docs shadcn cho RHF hiện vẫn dùng ví dụ zod v3.

## Decorate input border when there is error (with [Shadcn's form](https://ui.shadcn.com/docs/components/form))

Để decorate của `Slot` bên trong `FormControl` có tác dụng lên `Input` thì phải để `Input` ngay trong `FormControl`

```jsx title="form.tsx"
<Slot
  // other properties
  className={cn(error && "border-destructive")}
/>
```

```jsx title="input.tsx"
<FormControl>
  <Input /> {/* make sure Input is a direct child of FormControl */}
</FormControl>
```

Với component `Field` của shadcn (docs RHF hiện dùng bộ này), không cần gắn class theo `error` thủ công: thêm `data-invalid` vào `Field` và `aria-invalid` vào `Input`.

## Nested Form Array nhưng index không update UI đúng như code

Nếu dùng `console.log` thì update đúng, còn trong UI thì lại không đúng. VD **remove clicked** thì index cuối luôn bị
**remove** (UI) thay vì ngay cái index clicked Lỗi tại `key = {}`

```jsx
const { fields: nestedFields } = useFieldArray({ control, name });

// ...
{
  nestedFields.map((nestedItem, index) => (
    <NestedItem key={nestedItem.id} /> // should be .id
  ));
}
```

Ở RHF v8 (đang beta), `fields[].id` đổi thành `key` và option `keyName` bị bỏ, nên khi nâng cấp phải đổi thành `key={nestedItem.key}`.

## Custom validator

Check [this example](https://zod.dev/?id=customize-error-path)

Với zod v4, `.refine` nhận `path` trực tiếp:

```ts
const schema = z
  .object({ password: z.string(), confirm: z.string() })
  .refine((d) => d.password === d.confirm, {
    error: "Mật khẩu không khớp",
    path: ["confirm"],
  });
```

## Nếu như `form` không tự validate (chỉ sau khi submit mới validate)

Check xem có thêm `{ ...field }` vào trong form chưa

```jsx
<FormControl>
 <Input placeholder='Enter something...' {...field} />
</FormControl>
```

RHF mặc định `mode: "onSubmit"`, nên chỉ validate sau khi submit. Muốn validate khi đang nhập thì set `mode: "onChange"` (hoặc `onBlur`, `onTouched`) trong `useForm`.
