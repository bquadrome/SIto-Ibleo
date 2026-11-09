import { Link as RouterLink, NavLink as RouterNavLink } from 'react-router';

// Link del sito con la transizione di pagina (stili in app.css).
// Le ancore come /#faq restano fuori: scorrono dentro la stessa pagina, non la cambiano.
const animated = (to) => !String(to).includes('#');

export const Link = (props) => <RouterLink viewTransition={animated(props.to)} {...props} />;
export const NavLink = (props) => <RouterNavLink viewTransition={animated(props.to)} {...props} />;
