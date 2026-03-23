"""make_ac_no_and_ac_id_unique

Revision ID: 3d4117ef2eaf
Revises: 3b8c4e994986
Create Date: 2026-03-02 11:46:43.904081

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision: str = '3d4117ef2eaf'
down_revision: Union[str, Sequence[str], None] = '3b8c4e994986'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    """Upgrade schema: Make ac_no and ac_id unique."""
    # 1. ac_no ko unique banayein
    op.create_unique_constraint('uq_user_account_ac_no', 'user_account', ['ac_no'])
    
    
    # 3. Agar ac_unique_id ko bhi unique karna hai
    op.create_unique_constraint('uq_user_account_unique_id', 'user_account', ['ac_unique_id'])


def downgrade() -> None:
    """Downgrade schema: Remove unique constraints."""
    op.drop_constraint('uq_user_account_ac_no', 'user_account', type_='unique')
    op.drop_constraint('uq_user_account_unique_id', 'user_account', type_='unique')
