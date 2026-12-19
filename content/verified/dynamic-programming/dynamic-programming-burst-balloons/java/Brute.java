import java.io.*;
import java.util.*;

public class Brute {
    static int solve(int[] nums) {
        int n = nums.length, best = 0;
        int[] order = new int[n];
        for (int i = 0; i < n; i++) order[i] = i;
        best = Math.max(best, bestOver(nums, order, 0));
        return best;
    }

    static int bestOver(int[] nums, int[] order, int from) {
        if (from == order.length) return simulate(nums, order);
        int best = 0;
        for (int i = from; i < order.length; i++) {
            swap(order, from, i);
            best = Math.max(best, bestOver(nums, order, from + 1));
            swap(order, from, i);
        }
        return best;
    }

    static void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }

    static int simulate(int[] nums, int[] order) {
        ArrayList<Integer> alive = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) alive.add(i);
        int total = 0;
        for (int k : order) {
            int pos = alive.indexOf(k);
            int left = pos > 0 ? nums[alive.get(pos - 1)] : 1;
            int right = pos + 1 < alive.size() ? nums[alive.get(pos + 1)] : 1;
            total += left * nums[k] * right;
            alive.remove(pos);
        }
        return total;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(ints(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
