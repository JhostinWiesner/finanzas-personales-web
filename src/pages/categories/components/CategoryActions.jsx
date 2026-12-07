import RowActions from '../../../components/RowActions';

/**
 * Editar y eliminar una categoría, en la tabla y en la tarjeta. Una global solo la gestiona un ADMIN.
 * Responsable: Juan José (Persona B)
 * Props: category, isAdmin, onEdit(category), onDelete(category)
 */
export default function CategoryActions({ category, isAdmin, onEdit, onDelete }) {
  if (category.global && !isAdmin) {
    return null;
  }
  return <RowActions name={category.name} onEdit={() => onEdit(category)} onDelete={() => onDelete(category)} />;
}
