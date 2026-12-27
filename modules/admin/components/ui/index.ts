// The admin panel's own UI kit (Ant Design was tried and rejected — PROJECT-NOTES §2).
// Every panel page is built from these; colors are tokens in styles/global.css.
export { Button, Card, cx, EmptyState, Icon, PageHeader, StatusBadge, type Crumb, type IconName, type Tone } from './base';
export { Input, Select, Textarea } from './inputs';
export { ImagePreview } from './ImagePreview';
export { Pagination } from './Pager';
export {
  backHref,
  DataTable,
  PAGE_SIZES,
  pageSizeOf,
  queryHref,
  readTableState,
  safeBackPath,
  tableFilterValue,
  filterTableValue,
  withBack,
  type Column,
  type SearchParams,
  type TableState,
} from './DataTable';
export {
  Checkbox,
  Field,
  FieldControl,
  Fieldset,
  FieldTabs,
  Form,
  FormActions,
  FormError,
  Hint,
  moveItem,
  OrderButtons,
  Spacer,
  Tabs,
  useFieldTabs,
  type FieldSpec,
  type FieldTab,
  type Tab,
  type TabField,
  type UploadImage,
} from './form';
export { UiProvider, useConfirm, useToast, useAlert, type ConfirmOptions, type AlertOptions } from './UiProvider';
export { PersianDatePicker } from './PersianDatePicker';
