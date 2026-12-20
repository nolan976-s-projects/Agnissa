import Svg, { Circle, Path, Rect } from 'react-native-svg';

/** Versions pleines des icônes d'onglet, reprises de la maquette : lucide n'en propose pas. */
export type TabIconName = 'house' | 'users' | 'calendar' | 'clipboard' | 'message' | 'user';

export function FilledTabIcon({ name, color }: { name: TabIconName; color: string }) {
  const stroke = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  const solid = { fill: color, fillRule: 'evenodd' } as const;
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      {name === 'house' && (
        <>
          <Path
            {...solid}
            d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM15.2 21v-7a1 1 0 0 0-1-1h-4.4a1 1 0 0 0-1 1v7z"
          />
          <Path
            {...stroke}
            d="M8.8 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-3.8"
          />
        </>
      )}
      {name === 'users' && (
        <>
          <Path {...stroke} fill={color} d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2z" />
          <Circle {...stroke} fill={color} cx={9} cy={7} r={4} />
          <Path {...stroke} d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <Path {...stroke} d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      )}
      {name === 'calendar' && (
        <>
          <Path
            {...solid}
            d="M5 3.1h14A2.9 2.9 0 0 1 21.9 6v14a2.9 2.9 0 0 1-2.9 2.9H5A2.9 2.9 0 0 1 2.1 20V6A2.9 2.9 0 0 1 5 3.1zM2.1 9.2h19.8v1.8H2.1z"
          />
          <Path {...stroke} d="M8 2v3M16 2v3" />
        </>
      )}
      {name === 'clipboard' && (
        <>
          <Path
            {...solid}
            d="M6 3.1h12A2.9 2.9 0 0 1 20.9 6v14a2.9 2.9 0 0 1-2.9 2.9H6A2.9 2.9 0 0 1 3.1 20V6A2.9 2.9 0 0 1 6 3.1zM6.6 3.1h10.8v4H6.6zM11 10.2h6v1.8h-6zM11 15.2h6v1.8h-6zM7 10.2h2v1.8H7zM7 15.2h2v1.8H7z"
          />
          <Rect fill={color} x={8.2} y={1.4} width={7.6} height={4.2} rx={1.2} />
        </>
      )}
      {name === 'message' && <Path {...stroke} fill={color} d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />}
      {name === 'user' && (
        <>
          <Path {...stroke} fill={color} d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2z" />
          <Circle {...stroke} fill={color} cx={12} cy={7} r={4} />
        </>
      )}
    </Svg>
  );
}
