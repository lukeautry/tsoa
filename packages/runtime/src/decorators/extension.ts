export function Extension(_name: string, _value: ExtensionType | ExtensionType[]): PropertyDecorator & ClassDecorator {
  return () => {
    return;
  };
}

export type ExtensionType = string | number | boolean | null | ExtensionType[] | { [name: string]: ExtensionType | ExtensionType[] };
