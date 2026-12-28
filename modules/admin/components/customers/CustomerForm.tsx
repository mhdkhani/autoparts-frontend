'use client';

import { useState, type ReactNode, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { faDate } from '@admin/lib/format';
import { CustomerValidation } from '@shared/customer-validation';
import { useAdminForm } from '@admin/lib/client-api';
import { CUSTOMERS_HREF } from '@admin/lib/nav';
import { customerTagSuggestions, type CustomerAssignee, type CustomerDetail } from '@admin/lib/types';
import BirthDatePicker from './BirthDatePicker';
import CustomerAddresses from './CustomerAddresses';
import styles from './customers.module.css';
import { Button, Field, Form, FormActions, FormError, Input, Select, Tabs, Textarea } from '../ui';

const passwordHint = 'رمز عبور باید ۸ تا ۱۲۸ کاراکتر باشد. حروف انگلیسی، ارقام 0 تا 9 و نمادهای !@#$% مجازند.';

export default function CustomerForm({ customer, assignees, active, showOrders, showTickets, showGarage, showPartRequests, children }: {
  customer: CustomerDetail; assignees: CustomerAssignee[]; active: string; showOrders: boolean; showTickets: boolean; showGarage: boolean; showPartRequests: boolean; children: ReactNode;
}) {
  const router = useRouter();
  return <Tabs active={active} onSelect={key => {
    if (key !== active) router.push(`${CUSTOMERS_HREF}/${customer.id}?tab=${key}`, { scroll: false });
  }} tabs={[
    { key: 'profile', label: 'اطلاعات مشتری', content: <ProfileForm customer={customer} /> },
    { key: 'addresses', label: 'آدرس‌ها', content: <CustomerAddresses customer={customer} /> },
    { key: 'operations', label: 'عملیات مشتری', content: active === 'operations' && <OperationsForm customer={customer} assignees={assignees} /> },
    ...(showGarage ? [{ key:'garage', label:'خودروها', content:active==='garage' && children }] : []),
    ...(showOrders ? [{ key: 'orders', label: 'سفارش‌ها', content: active === 'orders' && children }] : []),
    ...(showTickets ? [{ key: 'tickets', label: 'تیکت‌ها', content: active === 'tickets' && children }] : []),
    ...(showPartRequests ? [{ key: 'part-requests', label: 'درخواست‌های قطعه', content: active === 'part-requests' && children }] : []),
  ]} />;
}

function OperationsForm({ customer, assignees }: { customer: CustomerDetail; assignees: CustomerAssignee[] }) {
  const form = useAdminForm();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await form.send('PUT', '/customers/' + customer.id + '/operations', {
      assigneeId: data.get('assigneeId') ? Number(data.get('assigneeId')) : null,
      customerTag: String(data.get('customerTag') ?? '').trim() || null,
      isActive: data.get('isActive') === 'true',
      adminNote: String(data.get('adminNote') ?? ''),
    }, 'عملیات مشتری ذخیره شد.');
  }
  return <Form onSubmit={submit} method="post">
    <FormError>{form.error}</FormError>
    <Field label="وضعیت حساب" htmlFor="isActive">
      <Select id="isActive" name="isActive" defaultValue={String(customer.isActive)}>
        <option value="true">فعال</option><option value="false">غیرفعال</option>
      </Select>
    </Field>
    <Field label="کارشناس پیگیری" htmlFor="assigneeId">
      <Select id="assigneeId" name="assigneeId" defaultValue={customer.assigneeId ?? ''}>
        <option value="">تعیین نشده</option>
        {assignees.map(admin => <option key={admin.id} value={admin.id}>{admin.fullName} ({admin.username})</option>)}
      </Select>
    </Field>
    <Field label="برچسب مشتری" htmlFor="customerTag">
      <Input id="customerTag" name="customerTag" list="customer-tag-options" maxLength={60}
        defaultValue={customer.customerTag ?? ''} placeholder="انتخاب یا وارد کردن برچسب" />
      <datalist id="customer-tag-options">
        {customerTagSuggestions.map(tag => <option key={tag} value={tag} />)}
      </datalist>
    </Field>
    <Field label="یادداشت داخلی ادمین" htmlFor="adminNote">
      <Textarea id="adminNote" name="adminNote" defaultValue={customer.adminNote ?? ''} />
    </Field>
    <FormActions><Button type="submit" variant="primary" loading={form.busy === 'save'}>ذخیره‌ی تغییرات</Button></FormActions>
  </Form>;
}

function ProfileForm({ customer }: { customer: CustomerDetail }) {
  const form = useAdminForm(CUSTOMERS_HREF);
  const [methodLogin, setMethodLogin] = useState<string>(customer.methodLogin ?? '');
  const passwordRequired = methodLogin === 'password' && !customer.hasPassword;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const mobile = CustomerValidation.normalizeDigits(String(data.get('mobile') ?? ''));
    const email = value('email');
    const nationalId = CustomerValidation.normalizeNationalId(value('nationalId'));
    const password = String(data.get('password') ?? '');

    if (!CustomerValidation.isMobile(mobile)) return form.setError('شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.');
    if (email && !CustomerValidation.isEmail(email)) return form.setError('آدرس ایمیل معتبر نیست.');
    if (nationalId && !CustomerValidation.isNationalId(nationalId)) return form.setError('کد ملی معتبر نیست.');
    if (!methodLogin) return form.setError('روش ورود را انتخاب کنید.');
    if (passwordRequired && !password) return form.setError('برای ورود با رمز عبور، یک رمز جدید تعیین کنید.');
    if (password && !CustomerValidation.isPassword(password)) return form.setError(passwordHint);

    await form.send('PUT', '/customers/' + customer.id, {
      mobile,
      email: email || null,
      firstName: value('firstName') || null,
      lastName: value('lastName') || null,
      birthDate: value('birthDate') || null,
      nationalId: nationalId || null,
      methodLogin,
      ...(password && { password }),
      gender: value('gender') || null,
    }, 'اطلاعات مشتری ذخیره شد.');
  }

  return (
    <Form method="post" onSubmit={submit}>
      <FormError>{form.error}</FormError>
      <div className={styles.fields}>
        <Field label="زمان ثبت‌نام" htmlFor="registeredAt">
          <Input id="registeredAt" readOnly value={faDate(customer.createdAt)} />
        </Field>
        <Field label="شماره موبایل" htmlFor="mobile" required>
          <Input id="mobile" name="mobile" type="tel" inputMode="numeric" ltr required defaultValue={customer.mobile} />
        </Field>
        <Field label="ایمیل" htmlFor="email">
          <Input id="email" name="email" type="email" ltr maxLength={255} defaultValue={customer.email ?? ''} />
        </Field>
        <Field label="نام" htmlFor="firstName">
          <Input id="firstName" name="firstName" maxLength={50} defaultValue={customer.firstName ?? ''} />
        </Field>
        <Field label="نام خانوادگی" htmlFor="lastName">
          <Input id="lastName" name="lastName" maxLength={50} defaultValue={customer.lastName ?? ''} />
        </Field>
        <Field label="تاریخ تولد" htmlFor="birthDate">
          <BirthDatePicker initialValue={customer.birthDate} />
        </Field>
        <Field label="کد ملی" htmlFor="nationalId">
          <Input id="nationalId" name="nationalId" ltr inputMode="numeric" maxLength={10}
            defaultValue={customer.nationalId ?? ''} />
        </Field>
        <Field label="جنسیت" htmlFor="gender">
          <Select id="gender" name="gender" defaultValue={customer.gender ?? ''}>
            <option value="">تعیین نشده</option>
            <option value="female">زن</option>
            <option value="male">مرد</option>
            <option value="undisclosed">ترجیح می‌دهم نگویم</option>
          </Select>
        </Field>
        <Field label="روش ورود" htmlFor="methodLogin" required>
          <Select id="methodLogin" name="methodLogin" value={methodLogin} required
            onChange={event => setMethodLogin(event.target.value)}>
            {!customer.methodLogin && <option value="">انتخاب کنید</option>}
            <option value="password">رمز عبور</option>
            <option value="otp">کد یک‌بارمصرف</option>
          </Select>
        </Field>
        <Field label="رمز عبور جدید" htmlFor="password" required={passwordRequired}
          hint={<>{passwordHint}{customer.hasPassword && ' برای حفظ رمز فعلی، این فیلد را خالی بگذارید.'}</>}>
          <Input id="password" name="password" type="password" ltr autoComplete="new-password"
            required={passwordRequired} />
        </Field>
      </div>
      <FormActions>
        <Button type="submit" variant="primary" loading={form.busy === 'save'} disabled={form.busy !== ''}>ذخیره‌ی تغییرات</Button>
        <Button href={CUSTOMERS_HREF}>انصراف</Button>
      </FormActions>
    </Form>
  );
}
