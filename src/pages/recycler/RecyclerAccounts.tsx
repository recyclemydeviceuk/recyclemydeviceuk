import Accounts, { AccountMonth } from '../../components/panel/Accounts';
import Loading from '../../components/panel/Loading';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { recyclerAPI } from '../../services/api';

export default function RecyclerAccounts() {
  const { data, error, reload } = useLoad<{ showFees: boolean; months: AccountMonth[] }>(recyclerAPI.accounts.getMonths);

  return (
    <PanelPage title="Accounts" subtitle="How many orders and phones you received, month by month">
      {data ? (
        <Accounts showFees={data.showFees} months={data.months} loadOrders={recyclerAPI.accounts.getMonth} />
      ) : (
        <Loading error={error} onRetry={reload} />
      )}
    </PanelPage>
  );
}
