# Redux Modules Structure

Cấu trúc Redux được tổ chức theo module pattern, mỗi module chứa tất cả logic liên quan (types, slice, saga) trong một thư mục.

## Cấu trúc thư mục

```
src/stores/redux/modules/
├── common/                    # Module chung (courses, etc.)
│   ├── types.ts              # TypeScript interfaces
│   ├── slice.ts              # Redux Toolkit slice
│   ├── saga.ts               # Redux Saga
│   └── index.ts              # Export tất cả
└── README.md                 # File này
```

## Module Common

Module `common` chứa các state và logic chung của ứng dụng:

### Types (`types.ts`)
- `Course`: Interface cho course object
- `CourseState`: Interface cho course state trong Redux

### Slice (`slice.ts`)
- Redux Toolkit slice với tên `common`
- Actions: fetchCoursesStart, fetchCoursesSuccess, fetchCoursesFailure, setSelectedCourseId, etc.
- Tự động lưu selectedCourseId vào localStorage

### Saga (`saga.ts`)
- Async operations cho fetch courses
- Retry mechanism với exponential backoff
- Mock API (có thể thay thế bằng API thật)

### Index (`index.ts`)
- Export tất cả types, actions, reducer, saga

## Cách sử dụng

### 1. Import từ module
```tsx
import { 
  setSelectedCourseId, 
  fetchCoursesRequest,
  Course,
  CourseState 
} from "@/stores/redux/modules/common";
```

### 2. Sử dụng trong component
```tsx
import { useAppDispatch, useAppSelector } from "@/stores/redux";

const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { courses, selectedCourseId, isLoading } = useAppSelector(state => state.common);
  
  const handleSelectCourse = (courseId: number) => {
    dispatch(setSelectedCourseId(courseId));
  };
  
  return (
    <div>
      {courses.map(course => (
        <button key={course.id} onClick={() => handleSelectCourse(course.id)}>
          {course.name}
        </button>
      ))}
    </div>
  );
};
```

## Thêm module mới

Để thêm module mới (ví dụ: `user`):

1. Tạo thư mục `src/stores/redux/modules/user/`
2. Tạo các file:
   - `types.ts` - TypeScript interfaces
   - `slice.ts` - Redux Toolkit slice
   - `saga.ts` - Redux Saga
   - `index.ts` - Export tất cả
3. Import vào `store.ts`:
   ```tsx
   import { userReducer, userSaga } from "./modules/user";
   
   export const store = configureStore({
     reducer: {
       common: commonReducer,
       user: userReducer,
     },
   });
   
   function* rootSaga() {
     yield all([
       fork(commonSaga),
       fork(userSaga),
     ]);
   }
   ```

## Ưu điểm của cấu trúc này

1. **Tổ chức rõ ràng**: Mỗi module chứa tất cả logic liên quan
2. **Dễ maintain**: Khi cần sửa logic của một feature, chỉ cần vào thư mục module đó
3. **Scalable**: Dễ dàng thêm module mới
4. **Type safety**: TypeScript interfaces được định nghĩa rõ ràng
5. **Reusable**: Có thể dễ dàng copy module sang project khác
