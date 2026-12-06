import ListCard from '../../../components/ListCard';
import CategoryActions from './CategoryActions';
import { ScopeChip, TypeChip } from './CategoryChips';

/**
 * Tarjeta de una categoría para el celular (DataTable → renderCard).
 * Responsable: Juan José (Persona B)
 * Props: category, canWrite, isAdmin, onEdit(category), onDelete(category)
 */
export default function CategoryCard({ category, canWrite, isAdmin, onEdit, onDelete }) {
  const showActions = canWrite && (!category.global || isAdmin);
  return (
    <ListCard
      title={category.name}
      meta={(
        <>
          <TypeChip type={category.type} />
          <ScopeChip global={category.global} />
        </>
      )}
      actions={showActions ? (
        <CategoryActions category={category} isAdmin={isAdmin} onEdit={onEdit} onDelete={onDelete} />
      ) : null}
    />
  );
}
