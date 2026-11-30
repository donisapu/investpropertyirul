<?php

namespace App\Enums;

/**
 * Property types as admins store them in properties.property_type. The admin form and the public
 * listing filter both read this list, so a filter value always matches stored data.
 */
enum PropertyType: string
{
    case Rumah = 'Rumah';
    case Apartemen = 'Apartemen';
    case Kos = 'Kos';
    case Restoran = 'Restoran';
    case Hotel = 'Hotel';
    case Ruko = 'Ruko';
    case Villa = 'Villa';

    public function label(): string
    {
        return $this->value;
    }

    /** @return list<array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(fn (self $type) => ['value' => $type->value, 'label' => $type->label()], self::cases());
    }
}
