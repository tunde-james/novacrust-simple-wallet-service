import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function IsNotSameWallet<T extends object>(
  property: keyof T,
  validationOptions?: ValidationOptions,
) {
  return function (object: T, propertyName: string) {
    registerDecorator({
      name: 'isNotSameWallet',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(value: T[keyof T], args: ValidationArguments) {
          const [relatedPropertyName] = args.constraints[0] as [keyof T];
          const relatedValue = (args.object as T)[relatedPropertyName];
          return value !== relatedValue;
        },
      },
    });
  };
}
