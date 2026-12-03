import { useLocation, useNavigate } from "react-router";

import { useAppDispatch, useAppSelector } from "../../hooks";
import { selectConstructorIngredients } from "../../features/burger-constructor/burger-constructor-slice";
import { createOrder } from "../../features/create-order/create-order-slice";
import { ROUTES } from "../../utils/contants";
import { getCookie } from "../../utils/cookie";

export default function useCheckout({ fromOrderPanel = false } = {}) {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { request, error } = useAppSelector((store) => store.createOrder);
  const checkingUser = useAppSelector((store) => store.user.request);
  const user = useAppSelector((store) => store.user.user ?? store.auth.user);
  const constructor = useAppSelector((store) => store.burgerConstructor);

  function checkout() {
    if (!user || !getCookie("accessToken")) {
      navigate(ROUTES.LOGIN, {
        replace: fromOrderPanel,
        state: { from: fromOrderPanel ? location : ROUTES.HOME },
      });
      return;
    }

    const ingredients = selectConstructorIngredients(constructor).map(({ _id }) => _id);
    void dispatch(createOrder({ ingredients }));
  }

  return { checkout, error, pending: request, disabled: request || checkingUser };
}
